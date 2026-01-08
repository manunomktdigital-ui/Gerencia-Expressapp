
import React, { useState, useEffect } from 'react';
import { Room, RoomStatus, RoomSession, PaymentMethod } from '../types';
import { Coffee, BedDouble, Eraser, DollarSign, CreditCard, Users, LayoutGrid, AlertTriangle, Clock, BellRing, Timer } from 'lucide-react';

interface Props {
  rooms: Room[];
  activeSessions: RoomSession[];
  history: RoomSession[];
  onRoomClick: (id: number) => void;
}

const Dashboard: React.FC<Props> = ({ rooms, activeSessions, history, onRoomClick }) => {
  const [now, setNow] = useState(new Date());

  // Atualiza o relógio a cada 30 segundos para manter os cronômetros precisos
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const getSessionForRoom = (roomId: number) => activeSessions.find(s => s.roomId === roomId);

  const getElapsedTime = (session: RoomSession | undefined) => {
    if (!session) return null;
    const diffMs = now.getTime() - session.checkIn.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const h = Math.floor(diffMins / 60);
    const m = diffMins % 60;
    return `${h}h ${m}m`;
  };

  const isOverdue = (session: RoomSession | undefined) => {
    if (!session) return false;
    const diffMins = Math.floor((now.getTime() - session.checkIn.getTime()) / 60000);
    let limitMins = session.stayType === '2H' ? 120 : session.stayType === '3H' ? 180 : 720;
    return diffMins > limitMins;
  };

  const overdueRooms = rooms.filter(r => r.status === RoomStatus.OCCUPIED && isOverdue(getSessionForRoom(r.id)));

  const totalCash = history
    .filter(s => s.paymentMethod === PaymentMethod.CASH)
    .reduce((acc, curr) => acc + (curr.totalValue || 0), 0);
    
  const totalCard = history
    .filter(s => s.paymentMethod === PaymentMethod.CARD)
    .reduce((acc, curr) => acc + (curr.totalValue || 0), 0);

  const countAvailable = rooms.filter(r => r.status === RoomStatus.AVAILABLE).length;
  const countOccupied = rooms.filter(r => r.status === RoomStatus.OCCUPIED).length;
  const countCleaning = rooms.filter(r => r.status === RoomStatus.CLEANING).length;

  const getStatusColor = (room: Room) => {
    const session = getSessionForRoom(room.id);
    const overdue = isOverdue(session);

    if (overdue) return 'bg-amber-100 border-amber-500 text-amber-900 animate-pulse-subtle shadow-amber-100';

    switch (room.status) {
      case RoomStatus.AVAILABLE: return 'bg-emerald-50 border-emerald-200 text-emerald-700';
      case RoomStatus.OCCUPIED: return 'bg-rose-50 border-rose-200 text-rose-700';
      case RoomStatus.CLEANING: return 'bg-amber-50 border-amber-200 text-amber-700';
      default: return 'bg-gray-50';
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Painel Operacional</h2>
          <p className="text-slate-500">Gestão de quartos e monitoramento em tempo real</p>
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hora Atual</p>
          <p className="text-xl font-mono font-bold text-slate-700">{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </header>

      {/* Resumo Financeiro e Operacional */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center">
            <DollarSign size={24} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase">Dinheiro</p>
            <p className="text-lg font-black text-slate-800">R$ {totalCash.toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
            <CreditCard size={24} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase">Cartão</p>
            <p className="text-lg font-black text-slate-800">R$ {totalCard.toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-slate-900 p-5 rounded-3xl shadow-lg flex items-center gap-4 text-white">
          <div className="w-12 h-12 bg-rose-600 rounded-2xl flex items-center justify-center">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-bold uppercase">Turno Atual</p>
            <p className="text-lg font-black">{history.length} saídas</p>
          </div>
        </div>

        <div className={`p-5 rounded-3xl border transition-all duration-500 flex items-center justify-around shadow-sm ${overdueRooms.length > 0 ? 'bg-amber-50 border-amber-300 ring-4 ring-amber-100' : 'bg-white border-gray-100'}`}>
          <div className="text-center">
            <p className="text-[10px] font-bold text-emerald-600 uppercase">Livres</p>
            <p className="text-xl font-black">{countAvailable}</p>
          </div>
          <div className="w-px h-8 bg-gray-100"></div>
          <div className="text-center relative">
            <p className="text-[10px] font-bold text-rose-600 uppercase">Ocupados</p>
            <div className="flex items-center justify-center gap-1.5">
              <p className="text-xl font-black">{countOccupied}</p>
              {overdueRooms.length > 0 && (
                <div className="flex items-center justify-center bg-amber-500 text-white rounded-full p-1 animate-bounce shadow-md">
                  <BellRing size={12} strokeWidth={3} />
                </div>
              )}
            </div>
          </div>
          <div className="w-px h-8 bg-gray-100"></div>
          <div className="text-center">
            <p className="text-[10px] font-bold text-amber-600 uppercase">Limpeza</p>
            <p className="text-xl font-black">{countCleaning}</p>
          </div>
        </div>
      </section>

      {overdueRooms.length > 0 && (
        <section className="space-y-3 animate-in fade-in slide-in-from-top duration-500">
          <div className="flex items-center gap-2 text-amber-600 mb-1">
            <BellRing size={18} className="animate-bounce" />
            <h3 className="font-bold text-xs uppercase tracking-wider">Alertas de Tempo Excedido</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {overdueRooms.map(r => {
              const session = getSessionForRoom(r.id);
              const elapsed = getElapsedTime(session);
              return (
                <div 
                  key={`alert-${r.id}`} 
                  onClick={() => onRoomClick(r.id)}
                  className="bg-amber-500 text-white p-4 rounded-2xl shadow-lg shadow-amber-200 flex items-center justify-between cursor-pointer hover:bg-amber-600 transition group active:scale-95"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-white/20 p-2 rounded-xl group-hover:rotate-12 transition-transform">
                      <AlertTriangle size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase opacity-80">Quarto #{r.id}</p>
                      <p className="font-black text-lg">Tempo Excedido</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase opacity-60">Uso Total</p>
                    <p className="font-mono font-bold">{elapsed}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="pt-4">
        <div className="flex items-center gap-2 mb-6">
          <LayoutGrid size={20} className="text-slate-400" />
          <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Mapa de Quartos</h3>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
          {rooms.map(room => {
            const session = getSessionForRoom(room.id);
            const overdue = isOverdue(session);
            const elapsed = getElapsedTime(session);
            
            return (
              <button
                key={room.id}
                onClick={() => onRoomClick(room.id)}
                className={`relative flex flex-col items-center justify-center p-6 min-h-[160px] rounded-3xl border-2 transition-all hover:scale-105 active:scale-95 shadow-sm ${getStatusColor(room)}`}
              >
                {overdue && (
                  <div className="absolute -top-3 -right-3 bg-amber-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase shadow-lg z-10 animate-bounce border-2 border-white">
                    Urgente
                  </div>
                )}
                
                <span className="text-3xl font-black mb-1">#{room.id.toString().padStart(2, '0')}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-3">{room.status}</span>

                {room.status === RoomStatus.OCCUPIED && elapsed && (
                  <div className={`flex flex-col items-center gap-1 p-2 rounded-xl w-full ${overdue ? 'bg-amber-500 text-white' : 'bg-rose-500/10 text-rose-600'}`}>
                    <div className="flex items-center gap-1.5">
                      <Timer size={12} className={overdue ? 'animate-pulse' : ''} />
                      <span className="font-mono font-bold text-sm">{elapsed}</span>
                    </div>
                    <span className="text-[8px] font-black uppercase tracking-tighter opacity-70">Tempo de Uso</span>
                  </div>
                )}

                {room.status === RoomStatus.CLEANING && (
                  <Eraser size={20} className="text-amber-500 animate-pulse" />
                )}

                {room.status === RoomStatus.AVAILABLE && (
                  <BedDouble size={20} className="text-emerald-500 opacity-40" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes pulse-subtle {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.9; transform: scale(1.02); border-color: #f59e0b; background-color: #fffbeb; }
        }
        .animate-pulse-subtle {
          animation: pulse-subtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
