import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TooltipProvider } from '@/components/ui/tooltip';
import { VehicleProvider } from '@/components/VehicleProvider';
import CockpitStartup from '@/components/CockpitStartup';
import DashboardLayout from '@/components/DashboardLayout';
import Index from '@/pages/Index';
import Predictions from '@/pages/Predictions';
import Analytics from '@/pages/Analytics';
import Performance from '@/pages/Performance';
import Architecture from '@/pages/Architecture';
import NotFound from '@/pages/NotFound';
export default function App(){return <TooltipProvider><BrowserRouter><VehicleProvider><CockpitStartup><Routes><Route element={<DashboardLayout/>}><Route path="/" element={<Index/>}/><Route path="/predictions" element={<Predictions/>}/><Route path="/analytics" element={<Analytics/>}/><Route path="/performance" element={<Performance/>}/><Route path="/architecture" element={<Architecture/>}/></Route><Route path="*" element={<NotFound/>}/></Routes></CockpitStartup></VehicleProvider></BrowserRouter></TooltipProvider>}
