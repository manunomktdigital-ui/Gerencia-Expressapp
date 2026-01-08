
import React, { useState, useEffect } from 'react';
import { Room, RoomStatus, RoomSession, PaymentMethod, StayType, StayPrices, Product } from '../types';
import { X, Plus, CheckCircle2, Eraser, Clock, Edit2, ShoppingBasket, ChevronDown, History as HistoryIcon, LogIn, ShoppingCart, MoveHorizontal, StickyNote, Percent, Trash2, ArrowRightLeft, AlertCircle } from 'lucide-react';

interface Props {
  room: Room;
  session?: RoomSession;
  availableProducts: Product[];
  cashierHistory: RoomSession[];
  availableRooms: Room[];
  onClose: () => void;
  onCheckIn: (roomId: number, type: StayType) => void;
  onAddConsumption: (item: { name: string, quantity: number, price: number }) => void;
  onRemoveConsumption: (id: string) => void;
  onCheckOut: (method: PaymentMethod, discount: number) => void;
  onSetAvailable: () => void;
  onTransferRoom: (sessionId: string, newRoomId: number) => void;
  onUpdateSession: (sessionId: string, updates: Partial<RoomSession>) => void;
  onChangeStayType?: (sessionId: string, newType: StayType) => void;
}

const RoomDetail: React.FC<Props> = ({ 
  room, 
  session, 
  availableProducts,
  cashierHistory,
  availableRooms,
  onClose, 
  onCheckIn, 
  onAddConsumption,
  onRemoveConsumption,
  onCheckOut, 
  onSetAvailable,
  onTransferRoom,
  onUpdateSession,
  onChangeStayType 
}) => {
  const [activeTab, setActiveTab] = useState<'status' | 'history'>('status');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [itemQty, setItemQty] = useState(1);
  const [isEditingStay, setIsEditingStay] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [pendingTransferRoomId, setPendingTransferRoomId] = useState<number | null>(null);
  const [discountValue, setDiscountValue] = useState(0);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    if (session) {
      const timer = setInterval(() => setNow(new Date()), 10000);
      return () => clearInterval(timer);
    }
  }, [session]);

  const consumptionTotal = session?.consumptions.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0) || 0;
  const rawTotal = (session?.basePrice || 0) + consumptionTotal;
  const finalTotal = Math.max(0, rawTotal - (discountValue || 0));

  const roomHistory = cashierHistory.filter(s => s.roomId === room.id).slice().reverse();

  const handleAddProduct = () => {
    const product = availableProducts.find(p => p.id === selectedProductId);
    if (!product) return;
    onAddConsumption({ name: product.name, price: product.price, quantity: itemQty });
    setSelectedProductId('');
    setItemQty(1);
  };

  const getStayMetrics = () => {
    if (!session) return null;
    const diffMs = now.getTime() - session.checkIn.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMins / 60);
    const remainingMins = diffMins % 60;
    let limitMins = session.stayType === '2H' ? 120 : session.stayType === '3H' ? 180 : 720;
    const progress = Math.min(100, (diffMins / limitMins) * 100);
    const isOverdue = diffMins > limitMins;
    return { diffHrs, remainingMins, progress, isOverdue };
  };

  const metrics = getStayMetrics();

  const handleConfirmTransfer = () => {
    if (pendingTransferRoomId && session) {
      onTransferRoom(session.id, pendingTransferRoomId);
      setPendingTransferRoomId(null);
      setIsTransferring(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex justify-end overflow-hidden">
      <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 relative">
        
        {/* MODAL DE CONFIRMAÇÃO DE TRANSFERÊNCIA */}
        {pendingTransferRoomId && (
          <div className="absolute inset-0 z-[60] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-xs rounded-3xl p-8 shadow-2xl text-center space-y-6 animate-in zoom-in duration-300">
              <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
                <AlertCircle size={32} />
              </div>
              <div>
                <h4 className="text-xl font-black text-slate-800 mb-2">Confirmar Troca</h4>
                <p className="text-slate-500 text-sm leading-relaxed">
                  Tem certeza que deseja transferir o cliente para o <span className="font-black text-slate-800">Quarto #{pendingTransferRoomId}</span>?
                </p>
              </div>
              <div className="space-y-3">
                <button 
                  onClick={handleConfirmTransfer}
                  className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-emerald-700 transition shadow-lg shadow-emerald-100 active:scale-95"
                >
                  Sim, Transferir
                </button>
                <button 
                  onClick={() => setPendingTransferRoomId(null)}
                  className="w-full bg-slate-100 text-slate-500 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition active:scale-95"
                >
                  Não, Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="p-6 border-b flex justify-between items-center bg-slate-50">
          <div className="flex items-center gap-4">
            <div>
              <h3 className="text-2xl font-bold text-slate-800">Quarto #{room.id.toString().padStart(2, '0')}</h3>
              <span className={`text-xs font-bold uppercase ${room.status === RoomStatus.AVAILABLE ? 'text-emerald-600' : room.status === RoomStatus.OCCUPIED ? 'text-rose-600' : 'text-amber-600'}`}>{room.status}</span>
            </div>
            {room.status === RoomStatus.OCCUPIED && (
              <button 
                onClick={() => setIsTransferring(!isTransferring)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${isTransferring ? 'bg-rose-600 text-white shadow-lg' : 'bg-slate-200 hover:bg-slate-300 text-slate-600'}`}
              >
                <MoveHorizontal size={14} /> {isTransferring ? 'Cancelar Transferência' : 'Trocar Quarto'}
              </button>
            )}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition"><X /></button>
        </div>

        {isTransferring && room.status === RoomStatus.OCCUPIED && session && (
          <div className="p-5 bg-emerald-50 border-b border-emerald-100 flex flex-col gap-4 animate-in fade-in slide-in-from-top duration-300 shadow-inner">
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-700">
                  <ArrowRightLeft size={18} className="animate-pulse" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Escolha o Novo Quarto:</p>
                </div>
                <span className="text-[9px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded uppercase">Livres</span>
             </div>
             <div className="grid grid-cols-6 gap-3">
                {availableRooms.length > 0 ? availableRooms.map(r => (
                  <button 
                    key={`transfer-to-${r.id}`}
                    onClick={() => setPendingTransferRoomId(r.id)}
                    className="aspect-square bg-white border-2 border-emerald-300 rounded-2xl font-black text-emerald-600 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all flex items-center justify-center text-xl shadow-md active:scale-90 hover:scale-105"
                  >
                    {r.id}
                  </button>
                )) : (
                  <div className="col-span-6 py-4 flex flex-col items-center gap-2">
                    <p className="text-xs text-emerald-600/60 italic font-medium">Não há quartos livres disponíveis.</p>
                  </div>
                )}
             </div>
          </div>
        )}

        <div className="flex bg-slate-50 px-6 border-b">
          <button onClick={() => setActiveTab('status')} className={`flex-1 py-4 text-sm font-bold border-b-2 transition ${activeTab === 'status' ? 'border-rose-600 text-rose-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>Operacional</button>
          <button onClick={() => setActiveTab('history')} className={`flex-1 py-4 text-sm font-bold border-b-2 transition ${activeTab === 'history' ? 'border-rose-600 text-rose-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>Histórico</button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'status' ? (
            <>
              {room.status === RoomStatus.AVAILABLE && (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle2 size={32} />
                    </div>
                    <h4 className="text-xl font-bold">Check-in</h4>
                    <p className="text-slate-500 text-sm">Selecione o tipo de estadia:</p>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {(Object.entries(StayPrices) as [StayType, { label: string, price: number }][]).map(([type, info]) => (
                      <button key={type} onClick={() => onCheckIn(room.id, type)} className="flex justify-between items-center p-5 border-2 border-gray-100 rounded-2xl hover:border-rose-600 hover:bg-rose-50 transition group">
                        <div className="flex items-center gap-4 text-left">
                          <div className="p-3 bg-gray-100 rounded-xl group-hover:bg-rose-100 group-hover:text-rose-600"><Clock size={24} /></div>
                          <div><p className="font-bold text-lg">{info.label}</p><p className="text-sm text-gray-500">Valor base</p></div>
                        </div>
                        <span className="text-xl font-black text-slate-800">R$ {info.price.toFixed(2)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {room.status === RoomStatus.OCCUPIED && session && (
                <>
                  <section className={`p-6 rounded-2xl relative overflow-hidden transition-colors ${metrics?.isOverdue ? 'bg-amber-600 text-white shadow-xl shadow-amber-100' : 'bg-slate-900 text-white shadow-lg shadow-slate-200'}`}>
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <span className="text-slate-400 text-xs block mb-1 uppercase tracking-widest font-black">Permanência</span>
                        <span className="text-3xl font-mono font-bold tracking-tighter">{metrics?.diffHrs}h {metrics?.remainingMins}m</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-400 text-xs block mb-1 uppercase tracking-widest font-black">Entrada</span>
                        <span className="font-bold">{session.checkIn.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                        <span>Plano: {StayPrices[session.stayType].label}</span>
                        <span>{metrics?.isOverdue ? 'TEMPO EXCEDIDO!' : `${Math.round(metrics?.progress || 0)}%`}</span>
                      </div>
                      <div className="w-full bg-white/20 h-2.5 rounded-full overflow-hidden border border-white/5">
                        <div className={`h-full transition-all duration-1000 ${metrics?.isOverdue ? 'bg-white animate-pulse' : 'bg-rose-500'}`} style={{ width: `${metrics?.progress}%` }} />
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-6 mt-6 border-t border-white/10">
                      {!isEditingStay ? (
                        <div className="flex items-center justify-between w-full">
                          <div className="flex flex-col">
                            <span className="text-[10px] uppercase opacity-50 font-bold">Valor Base</span>
                            <span className="text-2xl font-black">R$ {session.basePrice.toFixed(2)}</span>
                          </div>
                          <button onClick={() => setIsEditingStay(true)} className="flex items-center gap-2 text-[10px] font-black uppercase bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl transition-all border border-white/5">
                            <Edit2 size={12} /> Alterar
                          </button>
                        </div>
                      ) : (
                        <div className="w-full space-y-3">
                          <div className="grid grid-cols-3 gap-2">
                            {(Object.entries(StayPrices) as [StayType, { label: string, price: number }][]).map(([type, info]) => (
                              <button key={type} disabled={type === session.stayType} onClick={() => { onChangeStayType?.(session.id, type); setIsEditingStay(false); }} className={`p-2 text-[10px] font-bold rounded-lg border border-white/20 transition ${type === session.stayType ? 'bg-rose-600' : 'hover:bg-white/10'}`}>
                                {info.label}
                              </button>
                            ))}
                          </div>
                          <button onClick={() => setIsEditingStay(false)} className="text-[10px] font-bold uppercase opacity-60 w-full text-center hover:opacity-100">Cancelar</button>
                        </div>
                      )}
                    </div>
                  </section>

                  <section className="space-y-3">
                    <div className="flex items-center gap-2 text-slate-700">
                      <StickyNote size={18} className="text-amber-500" />
                      <h4 className="font-bold text-xs uppercase tracking-wider">Notas</h4>
                    </div>
                    <textarea 
                      value={session.notes || ''}
                      onChange={(e) => onUpdateSession(session.id, { notes: e.target.value })}
                      placeholder="Informações adicionais..."
                      className="w-full p-4 bg-amber-50/50 border border-amber-100 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-amber-200 min-h-[80px] text-slate-700 shadow-inner resize-none"
                    />
                  </section>

                  <section className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-slate-700">
                        <ShoppingBasket size={18} className="text-rose-500" />
                        <h4 className="font-bold text-xs uppercase tracking-wider">Lançar Consumo</h4>
                      </div>
                      <span className="text-emerald-600 font-black text-sm">Total: R$ {consumptionTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <select className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm appearance-none outline-none focus:ring-2 focus:ring-rose-500 pr-10" value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)}>
                          <option value="">Produto...</option>
                          {availableProducts.map(p => <option key={p.id} value={p.id}>{p.name} - R$ {p.price.toFixed(2)}</option>)}
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                      <input type="number" min="1" className="w-16 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-center outline-none focus:ring-2 focus:ring-rose-500 font-bold" value={itemQty} onChange={(e) => setItemQty(parseInt(e.target.value) || 1)} />
                      <button onClick={handleAddProduct} disabled={!selectedProductId} className="bg-rose-600 text-white p-3.5 rounded-2xl hover:bg-rose-700 transition shadow-lg active:scale-90"><Plus size={20} /></button>
                    </div>
                    <div className="space-y-2 max-h-40 overflow-y-auto bg-gray-50/50 p-2 rounded-2xl border border-dashed border-gray-200">
                      {session.consumptions.map(item => (
                        <div key={item.id} className="flex justify-between items-center p-3 bg-white rounded-xl text-sm border border-gray-100 shadow-sm group/item">
                          <div className="flex items-center gap-3">
                            <span className="bg-slate-100 px-2 py-0.5 rounded border text-[10px] font-black text-slate-600">{item.quantity}x</span>
                            <span className="font-bold text-slate-700">{item.name}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-black text-slate-900">R$ {(item.price * item.quantity).toFixed(2)}</span>
                            <button onClick={() => onRemoveConsumption(item.id)} className="text-gray-300 hover:text-rose-500 transition-colors p-1"><Trash2 size={14} /></button>
                          </div>
                        </div>
                      ))}
                      {session.consumptions.length === 0 && <p className="text-center text-gray-400 text-xs py-6 italic">Vazio.</p>}
                    </div>
                  </section>

                  <section className="pt-6 border-t mt-auto space-y-6">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-slate-500">
                        <Percent size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Desconto</span>
                      </div>
                      <div className="relative w-36">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-black">R$</span>
                        <input type="number" step="0.01" value={discountValue} onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)} className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border-none rounded-xl text-right text-sm font-black text-rose-600 outline-none focus:ring-2 focus:ring-rose-200 transition" />
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Líquido</span>
                        <span className="text-3xl font-black text-emerald-600">R$ {finalTotal.toFixed(2)}</span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <button onClick={() => onCheckOut(PaymentMethod.CASH, discountValue)} className="p-4 border-2 border-emerald-100 rounded-3xl hover:bg-emerald-50 transition text-emerald-700 font-black flex flex-col items-center group active:scale-95">
                        <span className="text-[10px] opacity-60 uppercase mb-1">Finalizar em</span> DINHEIRO
                      </button>
                      <button onClick={() => onCheckOut(PaymentMethod.CARD, discountValue)} className="p-4 border-2 border-blue-100 rounded-3xl hover:bg-blue-50 transition text-blue-700 font-black flex flex-col items-center group active:scale-95">
                        <span className="text-[10px] opacity-60 uppercase mb-1">Finalizar em</span> CARTÃO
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
                  <h4 className="text-xl font-black text-slate-800">Em Higienização</h4>
                  <p className="text-slate-500 text-sm max-w-[200px] mx-auto">A suíte está sendo preparada para o próximo cliente.</p>
                  <button onClick={onSetAvailable} className="bg-amber-500 text-white px-10 py-4 rounded-3xl font-black text-sm uppercase tracking-widest hover:bg-amber-600 transition w-full shadow-xl active:scale-95">Liberar Agora</button>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-6">
              <h4 className="font-bold text-slate-800 uppercase text-xs tracking-widest">Atendimentos Anteriores</h4>
              <div className="space-y-4">
                {roomHistory.map(h => {
                  const cTotal = h.consumptions.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
                  return (
                    <div key={h.id} className="bg-slate-50 p-6 rounded-3xl border border-slate-100 hover:border-rose-100 transition">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="font-black text-slate-800">{StayPrices[h.stayType].label}</p>
                          <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-1">{h.paymentMethod} • {h.checkOut?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                        <span className="font-black text-rose-600 text-lg">R$ {h.totalValue?.toFixed(2)}</span>
                      </div>
                      {h.notes && <p className="text-[11px] bg-amber-50 text-amber-800 p-3 rounded-xl mb-4 italic leading-relaxed">"{h.notes}"</p>}
                    </div>
                  );
                })}
                {roomHistory.length === 0 && <p className="text-center text-slate-400 text-sm py-20 italic">Histórico vazio.</p>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoomDetail;
