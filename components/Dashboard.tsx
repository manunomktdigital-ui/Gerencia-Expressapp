
import React from 'react';
import { Room, RoomStatus, RoomSession, PaymentMethod } from '../types';
import { Coffee, BedDouble, Eraser, DollarSign, CreditCard, Users, LayoutGrid } from 'lucide-react';

interface Props {
  rooms: Room[];
  history: RoomSession[];
  onRoomClick: (id: number) => void;
}

const Dashboard: React.FC<Props> = ({ rooms, history, onRoomClick }) => {
  // Cálculos financeiros do dia
  const totalCash = history
    .filter(s => s.paymentMethod === PaymentMethod.CASH)
    .reduce((acc, curr) => acc + (curr.totalValue || 0), 0);
    
  const totalCard = history
    .filter(s => s.paymentMethod === PaymentMethod.CARD)
    .reduce((acc, curr) => acc + (curr.totalValue || 0), 0);

  const totalRevenue = totalCash + totalCard;

  // Contadores de status
  const countAvailable = rooms.filter(r => r.status === RoomStatus.AVAILABLE).length;
  const countOccupied = rooms.filter(r => r.status === RoomStatus.OCCUPIED).length;
  const countCleaning = rooms.filter(r => r.status === RoomStatus.CLEANING).length;

  const getStatusColor = (status: RoomStatus) => {
    switch (status) {
      case RoomStatus.AVAILABLE: return 'bg-emerald-50 border-emerald-200 text-emerald-700';
      case RoomStatus.OCCUPIED: return 'bg-rose-50 border-rose-200 text-rose-700';
      case RoomStatus.CLEANING: return 'bg-amber-50 border-amber-200 text-amber-700';
      default: return 'bg-gray-50';
    }
  };

  const getStatusIcon = (status: RoomStatus) => {
    switch (status) {
      case RoomStatus.AVAILABLE: return <BedDouble className="text-emerald-500" />;
      case RoomStatus.OCCUPIED: return <Coffee className="text-rose-500" />;
      case RoomStatus.CLEANING: return <Eraser className="text-amber-500" />;
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <header>
        <h2 className="text-3xl font-bold text-slate-800">Painel Operacional</h2>
        <p className="text-slate-500">Resumo do dia e controle de quartos</p>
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
            <p className="text-xs text-slate-400 font-bold uppercase">Quartos Atendidos</p>
            <p className="text-lg font-black">{history.length}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-around">
          <div className="text-center">
            <p className="text-[10px] font-bold text-emerald-600 uppercase">Livres</p>
            <p className="text-xl font-black">{countAvailable}</p>
          </div>
          <div className="w-px h-8 bg-gray-100"></div>
          <div className="text-center">
            <p className="text-[10px] font-bold text-rose-600 uppercase">Ocupados</p>
            <p className="text-xl font-black">{countOccupied}</p>
          </div>
          <div className="w-px h-8 bg-gray-100"></div>
          <div className="text-center">
            <p className="text-[10px] font-bold text-amber-600 uppercase">Limpeza</p>
            <p className="text-xl font-black">{countCleaning}</p>
          </div>
        </div>
      </section>

      <div className="pt-4">
        <div className="flex items-center gap-2 mb-6">
          <LayoutGrid size={20} className="text-slate-400" />
          <h3 className="font-bold text-slate-700 uppercase tracking-wider text-sm">Mapa de Quartos</h3>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
          {rooms.map(room => (
            <button
              key={room.id}
              onClick={() => onRoomClick(room.id)}
              className={`flex flex-col items-center justify-center p-8 rounded-3xl border-2 transition-all hover:scale-105 active:scale-95 shadow-sm ${getStatusColor(room.status)}`}
            >
              <div className="mb-4">
                {getStatusIcon(room.status)}
              </div>
              <span className="text-2xl font-black mb-1">#{room.id.toString().padStart(2, '0')}</span>
              <span className="text-xs font-semibold uppercase tracking-wider opacity-80">{room.status}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
