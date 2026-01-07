
import React, { useState, useEffect } from 'react';
import { Room, RoomStatus, RoomSession, PaymentMethod, StayType, StayPrices, Product } from '../types';
import { X, Plus, CheckCircle2, Eraser, Clock, Edit2, ShoppingBasket, Zap, ChevronDown, History as HistoryIcon, LogIn, ShoppingCart } from 'lucide-react';

interface Props {
  room: Room;
  session?: RoomSession;
  availableProducts: Product[];
  cashierHistory: RoomSession[];
  onClose: () => void;
  onCheckIn: (roomId: number, type: StayType) => void;
  onAddConsumption: (item: { name: string, quantity: number, price: number }) => void;
  onCheckOut: (method: PaymentMethod) => void;
  onSetAvailable: () => void;
  onChangeStayType?: (sessionId: string, newType: StayType) => void;
}

const RoomDetail: React.FC<Props> = ({ 
  room, 
  session, 
  availableProducts,
  cashierHistory,
  onClose, 
  onCheckIn, 
  onAddConsumption, 
  onCheckOut, 
  onSetAvailable,
  onChangeStayType 
}) => {
  const [activeTab, setActiveTab] = useState<'status' | 'history'>('status');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [itemQty, setItemQty] = useState(1);
  const [isEditingStay, setIsEditingStay] = useState(false);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    if (session) {
      const timer = setInterval(() => setNow(new Date()), 10000);
      return () => clearInterval(timer);
    }
  }, [session]);

  const consumptionTotal = session?.consumptions.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0) || 0;
  const totalToPay = (session?.basePrice || 0) + consumptionTotal;

  // Filtra o histórico apenas para este quarto
  const roomHistory = cashierHistory.filter(s => s.roomId === room.id).slice().reverse();

  const handleAddProduct = () => {
    const product = availableProducts.find(p => p.id === selectedProductId);
    if (!product) return;
    
    onAddConsumption({
      name: product.name,
      price: product.price,
      quantity: itemQty
    });
    
    setSelectedProductId('');
    setItemQty(1);
  };

  const getStayMetrics = () => {
    if (!session) return null;
    const diffMs = now.getTime() - session.checkIn.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMins / 60);
    const remainingMins = diffMins % 60;

    let limitMins = 0;
    if (session.stayType === '2H') limitMins = 120;
    else if (session.stayType === '3H') limitMins = 180;
    else limitMins = 720;

    const progress = Math.min(100, (diffMins / limitMins) * 100);
    const isOverdue = diffMins > limitMins;

    return { diffHrs, remainingMins, progress, isOverdue, limitMins };
  };

  const metrics = getStayMetrics();

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex justify-end">
      <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        <div className="p-6 border-b flex justify-between items-center bg-slate-50">
          <div>
            <h3 className="text-2xl font-bold text-slate-800">Quarto #{room.id}</h3>
            <span className={`text-xs font-bold uppercase ${room.status === RoomStatus.AVAILABLE ? 'text-emerald-600' : room.status === RoomStatus.OCCUPIED ? 'text-rose-600' : 'text-amber-600'}`}>{room.status}</span>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition"><X /></button>
        </div>

        {/* Abas Superiores */}
        <div className="flex bg-slate-50 px-6 border-b">
          <button 
            onClick={() => setActiveTab('status')}
            className={`flex-1 py-4 text-sm font-bold border-b-2 transition ${activeTab === 'status' ? 'border-rose-600 text-rose-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          >
            Operacional
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-4 text-sm font-bold border-b-2 transition ${activeTab === 'history' ? 'border-rose-600 text-rose-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          >
            Histórico Local
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {activeTab === 'status' ? (
            <>
              {room.status === RoomStatus.AVAILABLE && (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle2 size={32} />
                    </div>
                    <h4 className="text-xl font-bold">Abrir Quarto</h4>
                    <p className="text-slate-500 text-sm">Selecione a modalidade de estadia:</p>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {(Object.entries(StayPrices) as [StayType, { label: string, price: number }][]).map(([type, info]) => (
                      <button 
                        key={type}
                        onClick={() => onCheckIn(room.id, type)}
                        className="flex justify-between items-center p-5 border-2 border-gray-100 rounded-2xl hover:border-rose-600 hover:bg-rose-50 transition group"
                      >
                        <div className="flex items-center gap-4 text-left">
                          <div className="p-3 bg-gray-100 rounded-xl group-hover:bg-rose-100 group-hover:text-rose-600">
                            <Clock size={24} />
                          </div>
                          <div>
                            <p className="font-bold text-lg">{info.label}</p>
                            <p className="text-sm text-gray-500">Valor base da entrada</p>
                          </div>
                        </div>
                        <span className="text-xl font-black text-slate-800">R$ {info.price.toFixed(2)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {room.status === RoomStatus.OCCUPIED && session && (
                <>
                  <section className={`p-6 rounded-2xl relative overflow-hidden transition-colors ${metrics?.isOverdue ? 'bg-amber-600 text-white' : 'bg-slate-900 text-white'}`}>
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <span className="text-slate-400 text-xs block mb-1 uppercase tracking-widest">Tempo de Uso</span>
                        <span className="text-3xl font-mono font-bold">{metrics?.diffHrs}h {metrics?.remainingMins}m</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-400 text-xs block mb-1 uppercase tracking-widest">Entrada</span>
                        <span className="font-bold">{session.checkIn.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-bold uppercase">
                        <span>{StayPrices[session.stayType].label}</span>
                        <span>{metrics?.isOverdue ? 'Tempo Excedido!' : `${Math.round(metrics?.progress || 0)}%`}</span>
                      </div>
                      <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-500 ${metrics?.isOverdue ? 'bg-white animate-pulse' : 'bg-rose-500'}`}
                          style={{ width: `${metrics?.progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-6 mt-6 border-t border-white/10">
                      {!isEditingStay ? (
                        <div className="flex items-center justify-between w-full">
                          <span className="text-xl font-bold">R$ {session.basePrice.toFixed(2)}</span>
                          <button 
                            onClick={() => setIsEditingStay(true)}
                            className="flex items-center gap-2 text-xs bg-white/10 hover:bg-white/20 px-3 py-2 rounded-lg transition"
                          >
                            <Edit2 size={12} /> Mudar Plano
                          </button>
                        </div>
                      ) : (
                        <div className="w-full space-y-3">
                          <p className="text-xs font-bold text-slate-400 uppercase">Alterar Plano para:</p>
                          <div className="grid grid-cols-3 gap-2">
                            {(Object.entries(StayPrices) as [StayType, { label: string, price: number }][]).map(([type, info]) => (
                              <button 
                                key={type}
                                disabled={type === session.stayType}
                                onClick={() => {
                                  onChangeStayType?.(session.id, type);
                                  setIsEditingStay(false);
                                }}
                                className={`p-2 text-[10px] font-bold rounded-lg border border-white/20 transition ${type === session.stayType ? 'bg-rose-600' : 'hover:bg-white/10'}`}
                              >
                                {info.label}
                              </button>
                            ))}
                          </div>
                          <button onClick={() => setIsEditingStay(false)} className="text-[10px] underline opacity-60 w-full text-center">Cancelar</button>
                        </div>
                      )}
                    </div>
                  </section>

                  <section className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-slate-700">
                        <ShoppingBasket size={18} className="text-rose-500" />
                        <h4 className="font-bold text-sm uppercase tracking-wider">Lançar Consumo</h4>
                      </div>
                      <span className="text-emerald-600 font-bold text-sm">R$ {consumptionTotal.toFixed(2)}</span>
                    </div>
                    
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <select 
                          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm appearance-none outline-none focus:ring-2 focus:ring-rose-500"
                          value={selectedProductId}
                          onChange={(e) => setSelectedProductId(e.target.value)}
                        >
                          <option value="">Selecione um produto...</option>
                          {availableProducts.map(p => (
                            <option key={p.id} value={p.id}>{p.name} - R$ {p.price.toFixed(2)}</option>
                          ))}
                        </select>
                        <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                      <input 
                        type="number" 
                        min="1"
                        className="w-16 p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-center outline-none focus:ring-2 focus:ring-rose-500"
                        value={itemQty}
                        onChange={(e) => setItemQty(parseInt(e.target.value) || 1)}
                      />
                      <button 
                        onClick={handleAddProduct}
                        disabled={!selectedProductId}
                        className="bg-rose-600 text-white p-3 rounded-xl disabled:opacity-50 hover:bg-rose-700 transition"
                      >
                        <Plus size={20} />
                      </button>
                    </div>

                    <div className="space-y-2 max-h-64 overflow-y-auto bg-gray-50/50 p-2 rounded-xl border border-dashed border-gray-200">
                      {session.consumptions.map(item => (
                        <div key={item.id} className="flex justify-between items-center p-3 bg-white rounded-xl text-sm border border-gray-100 shadow-sm">
                          <div className="flex items-center gap-3">
                            <span className="bg-slate-100 px-2 py-0.5 rounded border text-[10px] font-bold text-slate-600">{item.quantity}x</span>
                            <span className="font-medium text-slate-700">{item.name}</span>
                          </div>
                          <span className="font-bold text-slate-900">R$ {(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                      {session.consumptions.length === 0 && <p className="text-center text-gray-400 text-sm py-4 italic">Nenhum consumo registrado</p>}
                    </div>
                  </section>

                  <section className="pt-6 border-t mt-auto">
                    <div className="flex justify-between items-center mb-6">
                      <span className="text-lg font-bold">Total a Pagar</span>
                      <span className="text-3xl font-black text-emerald-600">R$ {totalToPay.toFixed(2)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <button onClick={() => onCheckOut(PaymentMethod.CASH)} className="p-4 border-2 border-emerald-100 rounded-2xl hover:bg-emerald-50 transition text-emerald-700 font-bold flex flex-col items-center">
                        <span className="text-xs opacity-60">Pagar em</span>
                        Dinheiro
                      </button>
                      <button onClick={() => onCheckOut(PaymentMethod.CARD)} className="p-4 border-2 border-blue-100 rounded-2xl hover:bg-blue-50 transition text-blue-700 font-bold flex flex-col items-center">
                        <span className="text-xs opacity-60">Pagar em</span>
                        Cartão
                      </button>
                    </div>
                  </section>
                </>
              )}

              {room.status === RoomStatus.CLEANING && (
                <div className="text-center py-20 space-y-6">
                  <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto animate-pulse">
                    <Eraser size={40} />
                  </div>
                  <h4 className="text-xl font-bold">Em Limpeza</h4>
                  <button onClick={onSetAvailable} className="bg-amber-500 text-white px-8 py-3 rounded-xl font-bold hover:bg-amber-600 transition w-full shadow-lg shadow-amber-200">Liberar Agora</button>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <HistoryIcon size={20} className="text-rose-600" />
                <h4 className="font-bold text-slate-800">Sessões Anteriores (Turno Atual)</h4>
              </div>
              
              <div className="space-y-4">
                {roomHistory.map(h => {
                  const cTotal = h.consumptions.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
                  return (
                    <div key={h.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="font-bold text-slate-800">{StayPrices[h.stayType].label}</p>
                          <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">{h.paymentMethod} • {h.checkOut?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                        <span className="font-black text-rose-600">R$ {h.totalValue?.toFixed(2)}</span>
                      </div>
                      
                      <div className="space-y-1.5 pt-3 border-t border-slate-200/60">
                        <div className="flex justify-between text-[11px] text-slate-500">
                          <span className="flex items-center gap-1"><LogIn size={10} /> Entrada:</span>
                          <span className="font-bold text-slate-700">R$ {h.basePrice.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-[11px] text-slate-500">
                          <span className="flex items-center gap-1"><ShoppingCart size={10} /> Consumos:</span>
                          <span className="font-bold text-slate-700">R$ {cTotal.toFixed(2)}</span>
                        </div>
                        
                        {h.consumptions.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {h.consumptions.map(c => (
                              <span key={c.id} className="text-[9px] bg-white border px-1.5 py-0.5 rounded text-slate-500">
                                {c.quantity}x {c.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                {roomHistory.length === 0 && (
                  <div className="text-center py-20 text-slate-400">
                    <HistoryIcon size={40} className="mx-auto mb-3 opacity-20" />
                    <p className="italic text-sm">Nenhuma sessão encerrada para este quarto neste turno.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoomDetail;
