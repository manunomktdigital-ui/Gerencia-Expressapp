
import React from 'react';
import { RoomSession, PaymentMethod, StayPrices } from '../types';
// Added ReceiptText to the imports from lucide-react
import { DollarSign, CreditCard, Users, TrendingUp, Power, ShoppingCart, LogIn, Hash, StickyNote, Ticket, ReceiptText } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  history: RoomSession[];
  onFinish?: () => void;
  isCurrent?: boolean;
  activeShiftId?: string;
}

const Cashier: React.FC<Props> = ({ history, onFinish, isCurrent, activeShiftId }) => {
  const totalCash = history
    .filter(s => s.paymentMethod === PaymentMethod.CASH)
    .reduce((acc, curr) => acc + (curr.totalValue || 0), 0);
    
  const totalCard = history
    .filter(s => s.paymentMethod === PaymentMethod.CARD)
    .reduce((acc, curr) => acc + (curr.totalValue || 0), 0);

  const totalRooms = history.length;
  const totalRevenue = totalCash + totalCard;

  const chartData = history.map((s) => ({
    name: `Q ${s.roomId}`,
    valor: s.totalValue
  }));

  const currentDate = new Date().toLocaleDateString('pt-BR');

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3 mb-2">
             <div className="flex items-center gap-2 bg-rose-100 text-rose-700 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm border border-rose-200">
                <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse"></span>
                Aberto
             </div>
             <div className="flex items-center gap-2 bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border border-slate-200">
                <Ticket size={12} />
                ID: {activeShiftId || 'N/A'}
             </div>
             <p className="text-slate-400 text-xs font-medium">{currentDate}</p>
          </div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Caixa Operacional</h2>
          <p className="text-slate-500 text-sm">Controle de entradas e saídas do turno vigente</p>
        </div>
        {isCurrent && (
          <button 
            onClick={onFinish}
            className="flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-rose-600 transition shadow-xl shadow-slate-200 active:scale-95 group"
          >
            <Power size={20} className="group-hover:rotate-90 transition-transform duration-300" /> 
            Encerrar Turno
          </button>
        )}
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-4">
            <DollarSign size={24} />
          </div>
          <span className="text-slate-500 text-sm font-medium uppercase tracking-widest text-[10px]">Dinheiro</span>
          <h4 className="text-2xl font-black mt-1">R$ {totalCash.toFixed(2)}</h4>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
            <CreditCard size={24} />
          </div>
          <span className="text-slate-500 text-sm font-medium uppercase tracking-widest text-[10px]">Cartão</span>
          <h4 className="text-2xl font-black mt-1">R$ {totalCard.toFixed(2)}</h4>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition">
          <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-4">
            <Users size={24} />
          </div>
          <span className="text-slate-500 text-sm font-medium uppercase tracking-widest text-[10px]">Atendimentos</span>
          <h4 className="text-2xl font-black mt-1">{totalRooms}</h4>
        </div>

        <div className="bg-slate-900 p-6 rounded-3xl shadow-xl text-white relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 opacity-10 rotate-12 group-hover:rotate-0 transition-transform duration-500">
             <TrendingUp size={120} />
          </div>
          <div className="w-12 h-12 bg-rose-600 text-white rounded-2xl flex items-center justify-center mb-4">
            <TrendingUp size={24} />
          </div>
          <span className="text-slate-400 text-sm font-medium uppercase tracking-widest text-[10px]">Total Geral</span>
          <h4 className="text-2xl font-black mt-1">R$ {totalRevenue.toFixed(2)}</h4>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <h4 className="font-bold text-lg flex items-center gap-2">
              <TrendingUp size={18} className="text-rose-500" />
              Vendas por Quarto
            </h4>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Turno: {activeShiftId}</span>
          </div>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-slate-800">
                          <p className="text-[10px] font-black uppercase text-slate-400 mb-1">{payload[0].payload.name}</p>
                          <p className="text-lg font-black">R$ {Number(payload[0].value).toFixed(2)}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="valor" fill="#e11d48" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col h-[520px]">
          <h4 className="font-bold text-lg mb-6 flex items-center gap-2">
            <Hash size={18} className="text-slate-400" />
            Log de Saídas
          </h4>
          <div className="space-y-4 overflow-y-auto pr-2 flex-1 scrollbar-thin scrollbar-thumb-gray-200">
            {history.slice().reverse().map(s => {
              const consumptionTotal = s.consumptions.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
              return (
                <div key={s.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-rose-200 transition group relative overflow-hidden">
                  <div className="flex items-center justify-between mb-3 relative z-10">
                    <div>
                      <p className="font-black text-slate-800 text-lg">Quarto {s.roomId}</p>
                      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{s.paymentMethod} • {StayPrices[s.stayType].label}</p>
                    </div>
                    <span className="font-black text-emerald-600 text-lg">R$ {s.totalValue?.toFixed(2)}</span>
                  </div>
                  
                  {s.notes && (
                    <div className="mb-3 flex gap-2 items-start bg-amber-50 p-2 rounded-lg border border-amber-100 relative z-10">
                      <StickyNote size={12} className="text-amber-500 mt-0.5" />
                      <p className="text-[10px] text-amber-700 italic leading-tight">{s.notes}</p>
                    </div>
                  )}

                  <div className="space-y-2 pt-3 border-t border-gray-200 relative z-10">
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2 text-slate-500">
                        <LogIn size={12} /> <span>Estadia Base:</span>
                      </div>
                      <span className="font-bold text-slate-700">R$ {s.basePrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2 text-slate-500">
                        <ShoppingCart size={12} /> <span>Consumos:</span>
                      </div>
                      <span className="font-bold text-slate-700">R$ {consumptionTotal.toFixed(2)}</span>
                    </div>
                    {s.discount && s.discount > 0 ? (
                      <div className="flex justify-between items-center text-xs text-rose-600 italic">
                        <div className="flex items-center gap-2">
                          <Ticket size={12} /> <span>Desconto:</span>
                        </div>
                        <span className="font-bold">- R$ {s.discount.toFixed(2)}</span>
                      </div>
                    ) : null}
                  </div>

                  {s.consumptions.length > 0 && (
                    <div className="mt-3 overflow-hidden max-h-0 group-hover:max-h-40 transition-all duration-300 relative z-10">
                      <p className="text-[9px] font-bold text-gray-400 uppercase mb-1">Itens Adicionais:</p>
                      <div className="flex flex-wrap gap-1">
                        {s.consumptions.map(c => (
                          <span key={c.id} className="text-[10px] bg-white border border-gray-100 px-2 py-0.5 rounded-md text-slate-600 shadow-sm">
                            {c.quantity}x {c.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {history.length === 0 && (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                 <div className="bg-slate-100 p-4 rounded-full mb-4">
                    <ReceiptText size={32} className="text-slate-300" />
                 </div>
                 <p className="text-slate-400 text-sm italic font-medium">Aguardando primeiras finalizações do turno...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cashier;
