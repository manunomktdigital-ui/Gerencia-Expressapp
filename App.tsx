
import React, { useState } from 'react';
import { Room, RoomStatus, RoomSession, ConsumptionItem, PaymentMethod, StayType, StayPrices, DailyCashier, Product } from './types';
import Dashboard from './components/Dashboard';
import RoomDetail from './components/RoomDetail';
import Cashier from './components/Cashier';
import ProductsManager from './components/ProductsManager';
import { LayoutDashboard, ReceiptText, History, PackageSearch } from 'lucide-react';

const INITIAL_ROOMS: Room[] = Array.from({ length: 14 }, (_, i) => ({
  id: i + 1,
  status: RoomStatus.AVAILABLE
}));

const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Água s/ Gás', price: 5.00 },
  { id: '2', name: 'Refrigerante Lata', price: 8.00 },
  { id: '3', name: 'Cerveja Lata', price: 10.00 },
  { id: '4', name: 'Energético', price: 18.00 },
];

const App: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [activeSessions, setActiveSessions] = useState<RoomSession[]>([]);
  const [currentCashierHistory, setCurrentCashierHistory] = useState<RoomSession[]>([]);
  const [pastCashiers, setPastCashiers] = useState<DailyCashier[]>([]);
  const [view, setView] = useState<'dashboard' | 'cashier' | 'history' | 'products'>('dashboard');
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);

  const handleCheckIn = (roomId: number, stayType: StayType) => {
    const newSession: RoomSession = {
      id: Math.random().toString(36).substr(2, 9),
      roomId,
      stayType,
      basePrice: StayPrices[stayType].price,
      checkIn: new Date(),
      consumptions: []
    };
    setActiveSessions([...activeSessions, newSession]);
    setRooms(rooms.map(r => r.id === roomId ? { ...r, status: RoomStatus.OCCUPIED, currentSessionId: newSession.id } : r));
  };

  const handleCheckOut = (sessionId: string, paymentMethod: PaymentMethod) => {
    const session = activeSessions.find(s => s.id === sessionId);
    if (!session) return;

    const consumptionValue = session.consumptions.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
    const totalValue = session.basePrice + consumptionValue;

    const completedSession: RoomSession = {
      ...session,
      checkOut: new Date(),
      paymentMethod,
      totalValue
    };

    setCurrentCashierHistory([...currentCashierHistory, completedSession]);
    setActiveSessions(activeSessions.filter(s => s.id !== sessionId));
    // STATUS: O quarto vai para limpeza e fica "preso" lá até ação manual
    setRooms(rooms.map(r => r.id === session.roomId ? { ...r, status: RoomStatus.CLEANING, currentSessionId: undefined } : r));
    setSelectedRoomId(null);
  };

  const handleCloseCashier = () => {
    if (currentCashierHistory.length === 0) {
      alert("Não há movimentações para fechar o caixa.");
      return;
    }
    const totalCash = currentCashierHistory.filter(s => s.paymentMethod === PaymentMethod.CASH).reduce((acc, curr) => acc + (curr.totalValue || 0), 0);
    const totalCard = currentCashierHistory.filter(s => s.paymentMethod === PaymentMethod.CARD).reduce((acc, curr) => acc + (curr.totalValue || 0), 0);
    const now = new Date();
    const shiftCode = `TURNO-${now.getHours()}${now.getMinutes()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newDailyCashier: DailyCashier = {
      id: shiftCode,
      date: now.toLocaleDateString('pt-BR'),
      sessions: [...currentCashierHistory],
      totalCash,
      totalCard,
      closedAt: now
    };

    setPastCashiers([newDailyCashier, ...pastCashiers]);
    setCurrentCashierHistory([]); 
    setView('history');
    alert(`Caixa ${shiftCode} fechado com sucesso!`);
  };

  const selectedRoom = rooms.find(r => r.id === selectedRoomId);
  const selectedSession = activeSessions.find(s => s.id === selectedRoom?.currentSessionId);

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <nav className="w-full md:w-64 bg-slate-900 text-white p-6 space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-rose-600 rounded-lg flex items-center justify-center font-bold text-xl">M</div>
          <h1 className="text-xl font-bold tracking-tight">MotelFlow</h1>
        </div>
        <div className="space-y-2">
          <button onClick={() => setView('dashboard')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${view === 'dashboard' ? 'bg-rose-600' : 'hover:bg-slate-800'}`}>
            <LayoutDashboard size={20} /> Painel Geral
          </button>
          <button onClick={() => setView('products')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${view === 'products' ? 'bg-rose-600' : 'hover:bg-slate-800'}`}>
            <PackageSearch size={20} /> Produtos
          </button>
          <button onClick={() => setView('cashier')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${view === 'cashier' ? 'bg-rose-600' : 'hover:bg-slate-800'}`}>
            <ReceiptText size={20} /> Caixa Atual
          </button>
          <button onClick={() => setView('history')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${view === 'history' ? 'bg-rose-600' : 'hover:bg-slate-800'}`}>
            <History size={20} /> Relatórios
          </button>
        </div>
      </nav>

      <main className="flex-1 p-4 md:p-8 bg-gray-50 overflow-y-auto">
        {view === 'dashboard' && <Dashboard rooms={rooms} history={currentCashierHistory} onRoomClick={setSelectedRoomId} />}
        {view === 'products' && <ProductsManager products={products} onAddProduct={(p) => setProducts([...products, {...p, id: Math.random().toString()}])} onRemoveProduct={(id) => setProducts(products.filter(p => p.id !== id))} />}
        {view === 'cashier' && <Cashier history={currentCashierHistory} onFinish={handleCloseCashier} isCurrent />}
        {view === 'history' && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold">Histórico de Fechamentos</h2>
            {pastCashiers.map(c => (
              <div key={c.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 mb-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="bg-slate-800 text-white px-3 py-1 rounded-full text-xs">{c.id}</span>
                  <span className="font-bold text-emerald-600">R$ {(c.totalCash + c.totalCard).toFixed(2)}</span>
                </div>
                <p className="text-sm text-gray-500">Data: {c.date} às {c.closedAt?.toLocaleTimeString()}</p>
              </div>
            ))}
          </div>
        )}
      </main>

      {selectedRoomId && (
        <RoomDetail 
          room={selectedRoom!} 
          session={selectedSession}
          availableProducts={products}
          cashierHistory={currentCashierHistory}
          onClose={() => setSelectedRoomId(null)}
          onCheckIn={handleCheckIn}
          onAddConsumption={(item) => {
            setActiveSessions(prev => prev.map(s => s.id === selectedSession?.id ? {...s, consumptions: [...s.consumptions, {...item, id: Math.random().toString()}]} : s));
          }}
          onCheckOut={(method) => handleCheckOut(selectedSession!.id, method)}
          onSetAvailable={() => {
            setRooms(rooms.map(r => r.id === selectedRoomId ? { ...r, status: RoomStatus.AVAILABLE } : r));
            setSelectedRoomId(null);
          }}
          onChangeStayType={(sid, type) => {
            setActiveSessions(prev => prev.map(s => s.id === sid ? {...s, stayType: type, basePrice: StayPrices[type].price} : s));
          }}
        />
      )}
    </div>
  );
};

export default App;
