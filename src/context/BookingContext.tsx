import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Service, Master, InspirationItem, Appointment, ServiceAddon, AddonChoice } from '../types/database';
import { tashkentDateAt } from '../lib/tashkentTime';
import { fetchAddonsByService, supabase, isSupabaseConfigured } from '../lib/supabase';
import { useBackClose } from '../lib/backStack';

interface BookingContextType {
  isBookingModalOpen: boolean;
  openBookingModal: (service?: Service, master?: Master, date?: string) => void;
  /** Открыть запись сразу на шаге «Дата и время» с выбранными услугой, днём и временем */
  openBookingAtSlot: (service: Service, date: string, time: string) => void;
  closeBookingModal: () => void;
  
  // Active selection
  selectedService: Service | null;
  setSelectedService: (service: Service | null) => void;
  selectedMaster: Master | null; // null represents "Any available stylist"
  setSelectedMaster: (master: Master | null) => void;
  selectedDate: string; // YYYY-MM-DD
  setSelectedDate: (date: string) => void;
  selectedTimeSlot: string; // "14:30"
  setSelectedTimeSlot: (slot: string) => void;
  bookingComment: string;
  setBookingComment: (comment: string) => void;
  
  // Add-ons
  addonsByService: Record<string, ServiceAddon[]>;
  reloadAddons: () => Promise<void>;
  selectedAddons: AddonChoice[];
  setSelectedAddons: React.Dispatch<React.SetStateAction<AddonChoice[]>>;
  setAddonQty: (addonId: string, qty: number) => void;
  toggleAddon: (addonId: string) => void;
  getAddonQty: (addonId: string) => number;

  // Attached Inspos (from Inspiration Gallery)
  attachedInspos: InspirationItem[];
  toggleAttachInspo: (inspo: InspirationItem) => void;
  removeAttachedInspo: (id: string) => void;
  clearAttachedInspos: () => void;
  
  // Flow steps
  bookingStep: number;
  setBookingStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  resetBooking: () => void;
  
  // Last created appointment result
  lastCreatedAppointment: Appointment | null;
  setLastCreatedAppointment: (appt: Appointment | null) => void;
  
  // Service detail modal
  activeDetailService: Service | null;
  openServiceDetail: (service: Service) => void;
  closeServiceDetail: () => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

// Helper for tomorrow's date in Tashkent (UTC+5) formatted YYYY-MM-DD
const getInitialBookingDate = () => tashkentDateAt(1);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedService, setSelectedServiceState] = useState<Service | null>(null);
  const [selectedMaster, setSelectedMaster] = useState<Master | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(getInitialBookingDate());
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  const [bookingComment, setBookingComment] = useState<string>('');
  const [attachedInspos, setAttachedInspos] = useState<InspirationItem[]>([]);
  const [bookingStep, setBookingStep] = useState<number>(1);
  const [lastCreatedAppointment, setLastCreatedAppointment] = useState<Appointment | null>(null);
  const [activeDetailService, setActiveDetailService] = useState<Service | null>(null);

  // Addons state
  const [addonsByService, setAddonsByService] = useState<Record<string, ServiceAddon[]>>({});
  const [selectedAddons, setSelectedAddons] = useState<AddonChoice[]>([]);

  const reloadAddons = useCallback(async () => {
    const data = await fetchAddonsByService();
    setAddonsByService(data);
  }, []);

  // Initial load and realtime subscription to service_addons & service_addon_links
  useEffect(() => {
    reloadAddons();

    if (!isSupabaseConfigured) return;

    const channel = supabase
      .channel('service-addons-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'service_addons' },
        () => {
          reloadAddons();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'service_addon_links' },
        () => {
          reloadAddons();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'services' },
        () => {
          reloadAddons();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [reloadAddons]);

  const setSelectedService = (service: Service | null) => {
    setSelectedServiceState(service);
    setSelectedAddons([]);
    setSelectedTimeSlot('');
  };

  const setAddonQty = (addonId: string, qty: number) => {
    setSelectedTimeSlot('');
    setSelectedAddons((prev) => {
      const filtered = prev.filter((item) => item.addonId !== addonId);
      if (qty > 0) {
        return [...filtered, { addonId, qty }];
      }
      return filtered;
    });
  };

  const toggleAddon = (addonId: string) => {
    setSelectedTimeSlot('');
    setSelectedAddons((prev) => {
      const existing = prev.find((item) => item.addonId === addonId);
      if (existing && existing.qty > 0) {
        return prev.filter((item) => item.addonId !== addonId);
      }
      return [...prev.filter((item) => item.addonId !== addonId), { addonId, qty: 1 }];
    });
  };

  const getAddonQty = (addonId: string): number => {
    const match = selectedAddons.find((item) => item.addonId === addonId);
    return match ? match.qty : 0;
  };

  const openBookingModal = (service?: Service, master?: Master, date?: string) => {
    if (date) {
      setSelectedDate(date);
    }
    if (service) {
      setSelectedServiceState(service);
      setSelectedAddons([]);
      const serviceAddons = addonsByService[service.id] || [];
      if (serviceAddons.length > 0) {
        setBookingStep(2); // Step 2 is Addons
      } else {
        setBookingStep(master ? 3 : 2); // No addons: Step 2 is Master or 3 is Date
      }
    } else {
      setBookingStep(1);
    }
    if (master) {
      setSelectedMaster(master);
    }
    setIsBookingModalOpen(true);
  };

  const openBookingAtSlot = (service: Service, date: string, time: string) => {
    setSelectedServiceState(service);
    setSelectedAddons([]);
    setSelectedMaster(null);
    setSelectedDate(date);
    setSelectedTimeSlot(time);
    // Шаги: услуга → [допы] → мастер → дата и время
    const hasAddons = (addonsByService[service.id] || []).length > 0;
    setBookingStep(hasAddons ? 4 : 3);
    setIsBookingModalOpen(true);
  };

  const closeBookingModal = () => {
    setIsBookingModalOpen(false);
  };

  const toggleAttachInspo = (inspo: InspirationItem) => {
    setAttachedInspos((prev) => {
      const exists = prev.some((item) => item.id === inspo.id);
      if (exists) {
        return prev.filter((item) => item.id !== inspo.id);
      }
      return [...prev, inspo];
    });
  };

  const removeAttachedInspo = (id: string) => {
    setAttachedInspos((prev) => prev.filter((item) => item.id !== id));
  };

  const clearAttachedInspos = () => {
    setAttachedInspos([]);
  };

  const nextStep = () => {
    setBookingStep((prev) => Math.min(prev + 1, 7));
  };

  const prevStep = () => {
    setBookingStep((prev) => Math.max(prev - 1, 1));
  };

  const resetBooking = () => {
    setSelectedServiceState(null);
    setSelectedMaster(null);
    setSelectedDate(getInitialBookingDate());
    setSelectedTimeSlot('');
    setBookingComment('');
    setSelectedAddons([]);
    setBookingStep(1);
    setLastCreatedAppointment(null);
  };

  const openServiceDetail = (service: Service) => {
    setActiveDetailService(service);
  };

  const closeServiceDetail = () => {
    setActiveDetailService(null);
  };
  useBackClose(isBookingModalOpen, closeBookingModal);
  useBackClose(!!activeDetailService, closeServiceDetail);

  return (
    <BookingContext.Provider
      value={{
        isBookingModalOpen,
        openBookingModal,
        openBookingAtSlot,
        closeBookingModal,
        selectedService,
        setSelectedService,
        selectedMaster,
        setSelectedMaster,
        selectedDate,
        setSelectedDate,
        selectedTimeSlot,
        setSelectedTimeSlot,
        bookingComment,
        setBookingComment,
        addonsByService,
        reloadAddons,
        selectedAddons,
        setSelectedAddons,
        setAddonQty,
        toggleAddon,
        getAddonQty,
        attachedInspos,
        toggleAttachInspo,
        removeAttachedInspo,
        clearAttachedInspos,
        bookingStep,
        setBookingStep,
        nextStep,
        prevStep,
        resetBooking,
        lastCreatedAppointment,
        setLastCreatedAppointment,
        activeDetailService,
        openServiceDetail,
        closeServiceDetail,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = (): BookingContextType => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
};
