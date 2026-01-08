
import React, { useState, useEffect, useMemo } from 'react';
import { Room, RoomStatus, RoomSession, ConsumptionItem, PaymentMethod, StayType, StayPrices, DailyCashier, Product } from './types';
import Dashboard from './components/Dashboard';
import RoomDetail from './components/RoomDetail';
import Cashier from './components/Cashier';
import ProductsManager from './components/ProductsManager';
import { LayoutDashboard, ReceiptText, History, PackageSearch, TrendingUp, Calendar, Trash2 } from 'lucide-react';

const INITIAL_ROOMS: Room[] = Array.from({ length: 14 }, (_, i) => ({
  id: i + 1,
  status: RoomStatus.AVAILABLE
}));

const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Água s/ Gás 500ml', price: 5.00 },
  { id: '2', name: 'Refrigerante Lata', price: 8.00 },
  { id: '3', name: 'Cerveja Heineken Long Neck', price: 12.00 },
  { id: '4', name: 'Energético Red Bull', price: 18.00 },
  { id: '5', name: 'Suco de Laranja 300ml', price: 9.00 },
  { id: '6', name: 'Vinho Tinto 750ml', price: 45.00 },
  { id: '7', name: 'Preservativo (unidade)', price: 5.00 },
  { id: '8', name: 'Kit Higiene Premium', price: 15.00 },
  { id: '9', name: 'Porção de Batata Frita', price: 35.00 },
  { id: '10', name: 'Tábua de Frios', price: 55.00 },
  { id: '11', name: 'Sanduíche Natural', price: 18.00 },
  { id: '12', name: 'Chocolate Barra', price: 10.00 },
  { id: '13', name: 'Vinho Branco 750ml', price: 48.00 },
  { id: '14', name: 'Whisky Dose', price: 25.00 },
];

const generateShiftId = () => {
  const now = new Date();
  const dateStr = `${now.getDate().toString().padStart(2, '0')}${(now.getMonth() + 1).toString().padStart(2, '0')}`;
  const randomStr = Math.floor(1000 + Math.random() * 9000);
  return `SHIFT-${dateStr}-${randomStr}`;
};

const App: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>(() => {
    const saved = localStorage.getItem('mf_rooms');
    return saved ? JSON.parse(saved) : INITIAL_ROOMS;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('mf_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [activeShiftId, setActiveShiftId] = useState<string>(() => {
    const saved = localStorage.getItem('mf_active_shift_id');
    return saved || generateShiftId();
  });

  const [activeSessions, setActiveSessions] = useState<RoomSession[]>(() => {
    const saved = localStorage.getItem('mf_sessions');
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return parsed.map((s: any) => ({
      ...s,
      checkIn: new Date(s.checkIn),
      checkOut: s.checkOut ? new Date(s.checkOut) : undefined
    }));
  });

  const [currentCashierHistory, setCurrentCashierHistory] = useState<RoomSession[]>(() => {
    const saved = localStorage.getItem('mf_cashier_history');
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return parsed.map((s: any) => ({
      ...s,
      checkIn: new Date(s.checkIn),
      checkOut: s.checkOut ? new Date(s.checkOut) : undefined
    }));
  });

  const [pastCashiers, setPastCashiers] = useState<DailyCashier[]>(() => {
    const saved = localStorage.getItem('mf_past_cashiers');
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return parsed.map((c: any) => ({
      ...c,
      closedAt: c.closedAt ? new Date(c.closedAt) : undefined,
      sessions: c.sessions.map((s: any) => ({
        ...s,
        checkIn: new Date(s.checkIn),
        checkOut: new Date(s.checkOut)
      }))
    }));
  });

  const [view, setView] = useState<'dashboard' | 'cashier' | 'history' | 'products'>('dashboard');
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);

  useEffect(() => {
    localStorage.setItem('mf_rooms', JSON.stringify(rooms));
    localStorage.setItem('mf_products', JSON.stringify(products));
    localStorage.setItem('mf_active_shift_id', activeShiftId);
    localStorage.setItem('mf_sessions', JSON.stringify(activeSessions));
    localStorage.setItem('mf_cashier_history', JSON.stringify(currentCashierHistory));
    localStorage.setItem('mf_past_cashiers', JSON.stringify(pastCashiers));
  }, [rooms, products, activeShiftId, activeSessions, currentCashierHistory, pastCashiers]);

  const monthlyRevenue = useMemo(() => {
    const months: Record<string, { total: number, cash: number, card: number, count: number }> = {};
    pastCashiers.forEach(cashier => {
      if (!cashier.closedAt) return;
      const monthYear = cashier.closedAt.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
      const capitalizedMonth = monthYear.charAt(0).toUpperCase() + monthYear.slice(1);
      if (!months[capitalizedMonth]) months[capitalizedMonth] = { total: 0, cash: 0, card: 0, count: 0 };
      months[capitalizedMonth].total += (cashier.totalCash + cashier.totalCard);
      months[capitalizedMonth].cash += cashier.totalCash;
      months[capitalizedMonth].card += cashier.totalCard;
      months[capitalizedMonth].count += cashier.sessions.length;
    });
    return Object.entries(months).reverse();
  }, [pastCashiers]);

  const handleCheckIn = (roomId: number, stayType: StayType) => {
    const newSession: RoomSession = {
      id: `S-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      roomId,
      stayType,
      basePrice: StayPrices[stayType].price,
      checkIn: new Date(),
      consumptions: [],
      notes: '',
      discount: 0
    };
    setActiveSessions([...activeSessions, newSession]);
    setRooms(rooms.map(r => r.id === roomId ? { ...r, status: RoomStatus.OCCUPIED, currentSessionId: newSession.id } : r));
  };

  const handleTransferRoom = (sessionId: string, newRoomId: number) => {
    const session = activeSessions.find(s => s.id === sessionId);
    if (!session) return;
    const oldRoomId = session.roomId;

    setRooms(prev => prev.map(r => {
      if (r.id === oldRoomId) return { ...r, status: RoomStatus.CLEANING, currentSessionId: undefined };
      if (r.id === newRoomId) return { ...r, status: RoomStatus.OCCUPIED, currentSessionId: sessionId };
      return r;
    }));

    setActiveSessions(prev => prev.map(s => s.id === sessionId ? { ...s, roomId: newRoomId } : s));
    setSelectedRoomId(null);
  };

  const handleUpdateSession = (sessionId: string, updates: Partial<RoomSession>) => {
    setActiveSessions(activeSessions.map(s => s.id === sessionId ? { ...s, ...updates } : s));
  };

  const handleCheckOut = (sessionId: string, paymentMethod: PaymentMethod, discount: number = 0) => {
    const session = activeSessions.find(s => s.id === sessionId);
    if (!session) return;
    const consumptionValue = session.consumptions.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
    const totalValue = Math.max(0, (session.basePrice + consumptionValue) - discount);
    const completedSession: RoomSession = { ...session, checkOut: new Date(), paymentMethod, totalValue, discount };
    setCurrentCashierHistory([...currentCashierHistory, completedSession]);
    setActiveSessions(activeSessions.filter(s => s.id !== sessionId));
    setRooms(rooms.map(r => r.id === session.roomId ? { ...r, status: RoomStatus.CLEANING, currentSessionId: undefined } : r));
    setSelectedRoomId(null);
  };

  const handleCloseCashier = () => {
    if (currentCashierHistory.length === 0) return alert("Não há movimentações para fechar o caixa.");
    const totalCash = currentCashierHistory.filter(s => s.paymentMethod === PaymentMethod.CASH).reduce((acc, curr) => acc + (curr.totalValue || 0), 0);
    const totalCard = currentCashierHistory.filter(s => s.paymentMethod === PaymentMethod.CARD).reduce((acc, curr) => acc + (curr.totalValue || 0), 0);
    const now = new Date();
    
    const newDailyCashier: DailyCashier = { 
      id: activeShiftId, 
      date: now.toLocaleDateString('pt-BR'), 
      sessions: [...currentCashierHistory], 
      totalCash, 
      totalCard, 
      closedAt: now 
    };

    setPastCashiers([newDailyCashier, ...pastCashiers]);
    setCurrentCashierHistory([]); 
    
    const nextId = generateShiftId();
    setActiveShiftId(nextId);
    
    setView('history');
    alert(`Caixa ${activeShiftId} encerrado. Próximo turno: ${nextId}`);
  };

  const handleResetSystem = () => {
    if (window.confirm("ATENÇÃO: Isso apagará TODOS os relatórios, históricos e sessões ativas para iniciar o sistema do zero. Deseja continuar?")) {
      setRooms(INITIAL_ROOMS);
      setActiveSessions([]);
      setCurrentCashierHistory([]);
      setPastCashiers([]);
      const nextId = generateShiftId();
      setActiveShiftId(nextId);
      localStorage.clear();
      alert("Sistema reiniciado com sucesso! Todos os dados de teste foram apagados.");
      setView('dashboard');
    }
  };

  const selectedRoom = rooms.find(r => r.id === selectedRoomId);
  const selectedSession = activeSessions.find(s => s.id === selectedRoom?.currentSessionId);

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <nav className="w-full md:w-64 bg-slate-900 text-white p-6 space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-rose-600 rounded-lg flex items-center justify-center font-bold text-xl text-white">M</div>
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
        {view === 'dashboard' && <Dashboard rooms={rooms} activeSessions={activeSessions} history={currentCashierHistory} onRoomClick={setSelectedRoomId} />}
        {view === 'products' && (
          <ProductsManager products={products} onAddProduct={(p) => setProducts([...products, {...p, id: `P-${Date.now()}`}])} onRemoveProduct={(id) => setProducts(products.filter(p => p.id !== id))} />
        )}
        {view === 'cashier' && <Cashier history={currentCashierHistory} onFinish={handleCloseCashier} isCurrent activeShiftId={activeShiftId} />}
        {view === 'history' && (
          <div className="space-y-10 pb-10">
            <header className="flex justify-between items-start">
              <div>
                <h2 className="text-3xl font-bold text-slate-800">Relatórios de Vendas</h2>
                <p className="text-slate-500">Histórico de fechamentos e faturamento mensal</p>
              </div>
              <button 
                onClick={handleResetSystem}
                className="flex items-center gap-2 px-4 py-2 border-2 border-rose-100 text-rose-500 hover:bg-rose-50 rounded-xl transition text-xs font-bold uppercase tracking-wider"
              >
                <Trash2 size={16} /> Zerar Sistema
              </button>
            </header>
            <section className="space-y-4">
              <h3 className="font-bold text-slate-700 flex items-center gap-2 uppercase tracking-wider text-sm">
                <TrendingUp size={18} className="text-emerald-500" /> Resumo por Mês
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {monthlyRevenue.length === 0 ? (
                  <div className="col-span-full bg-white p-12 rounded-3xl border border-dashed border-gray-200 text-center text-slate-400 italic">Aguardando fechamento de caixa.</div>
                ) : (
                  monthlyRevenue.map(([month, data]) => (
                    <div key={month} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><Calendar size={60} /></div>
                      <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">{month}</p>
                      <h4 className="text-2xl font-black text-emerald-600 mb-4">R$ {data.total.toFixed(2)}</h4>
                      <div className="space-y-2 border-t pt-4">
                        <div className="flex justify-between text-xs text-slate-500 font-medium"><span>Dinheiro:</span><span>R$ {data.cash.toFixed(2)}</span></div>
                        <div className="flex justify-between text-xs text-slate-500 font-medium"><span>Cartão:</span><span>R$ {data.card.toFixed(2)}</span></div>
                        <div className="flex justify-between text-xs text-slate-500 font-medium"><span>Atendimentos:</span><span>{data.count}</span></div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
            <section className="space-y-4">
              <h3 className="font-bold text-slate-700 flex items-center gap-2 uppercase tracking-wider text-sm"><History size={18} className="text-rose-500" /> Fechamentos Individuais</h3>
              <div className="grid grid-cols-1 gap-4">
                {pastCashiers.length === 0 ? (
                  <div className="bg-white p-20 rounded-3xl border border-dashed border-gray-200 flex flex-col items-center justify-center text-slate-400 italic">Nenhum turno fechado ainda.</div>
                ) : (
                  pastCashiers.map(c => (
                    <div key={c.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4 hover:border-rose-200 transition">
                      <div><div className="flex items-center gap-2 mb-2"><span className="bg-slate-800 text-white px-3 py-1 rounded-full text-[10px] font-bold">{c.id}</span><span className="text-sm text-slate-500">{c.date} às {c.closedAt?.toLocaleTimeString()}</span></div><p className="text-slate-600 font-medium">{c.sessions.length} atendimentos</p></div>
                      <div className="text-right"><p className="text-[10px] font-bold text-slate-400 uppercase">Total do Turno</p><p className="text-2xl font-black text-slate-800">R$ {(c.totalCash + c.totalCard).toFixed(2)}</p></div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        )}
      </main>

      {selectedRoomId && selectedRoom && (
        <RoomDetail 
          room={selectedRoom} 
          session={selectedSession}
          availableProducts={products}
          cashierHistory={currentCashierHistory}
          availableRooms={rooms.filter(r => r.status === RoomStatus.AVAILABLE)}
          onClose={() => setSelectedRoomId(null)}
          onCheckIn={handleCheckIn}
          onTransferRoom={handleTransferRoom}
          onUpdateSession={handleUpdateSession}
          onAddConsumption={(item) => setActiveSessions(prev => prev.map(s => s.id === selectedSession?.id ? {...s, consumptions: [...s.consumptions, {...item, id: `C-${Date.now()}`}]} : s))}
          onRemoveConsumption={(id) => setActiveSessions(prev => prev.map(s => s.id === selectedSession?.id ? {...s, consumptions: s.consumptions.filter(c => c.id !== id)} : s))}
          onCheckOut={(method, discount) => handleCheckOut(selectedSession!.id, method, discount)}
          onSetAvailable={() => { setRooms(rooms.map(r => r.id === selectedRoomId ? { ...r, status: RoomStatus.AVAILABLE } : r)); setSelectedRoomId(null); }}
          onChangeStayType={(sid, type) => setActiveSessions(prev => prev.map(s => s.id === sid ? {...s, stayType: type, basePrice: StayPrices[type].price} : s))}
        />
      )}
    </div>
  );
};

export default App;
