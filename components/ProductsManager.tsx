
import React, { useState } from 'react';
import { Product } from '../types';
import { Package, Plus, Trash2, DollarSign, Tag, Search } from 'lucide-react';

interface Props {
  products: Product[];
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onRemoveProduct: (id: string) => void;
}

const ProductsManager: React.FC<Props> = ({ products, onAddProduct, onRemoveProduct }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;
    onAddProduct({ name, price: parseFloat(price) });
    setName('');
    setPrice('');
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-10">
      <header>
        <h2 className="text-3xl font-bold text-slate-800">Catálogo de Produtos</h2>
        <p className="text-slate-500">Gerencie os itens disponíveis para consumo nos quartos</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulário de Cadastro */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-fit sticky top-8">
          <h3 className="font-bold mb-6 flex items-center gap-2 text-slate-700">
            <Plus size={18} className="text-rose-500" /> Cadastrar Novo Item
          </h3>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase mb-1.5 block">Nome do Produto</label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Cerveja Long Neck"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-rose-500 outline-none transition text-sm"
                  required
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase mb-1.5 block">Preço de Venda (R$)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="number" 
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0,00"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-rose-500 outline-none transition text-sm"
                  required
                />
              </div>
            </div>
            <button 
              type="submit"
              className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-rose-600 transition flex items-center justify-center gap-2 shadow-lg shadow-slate-100 active:scale-95"
            >
              <Plus size={18} /> Adicionar ao Estoque
            </button>
          </form>
        </div>

        {/* Lista de Produtos */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3">
            <Search className="text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Pesquisar produto no catálogo..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none text-sm text-slate-600"
            />
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 sticky top-0 z-10">
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Item</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Preço</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-sm">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-slate-50 transition group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 group-hover:text-rose-500 transition">
                            <Package size={16} />
                          </div>
                          <span className="font-bold text-slate-700">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full font-black text-xs">
                          R$ {product.price.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => onRemoveProduct(product.id)}
                          className="p-2 text-rose-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Excluir produto"
                        >
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-6 py-20 text-center">
                        <div className="flex flex-col items-center gap-2 text-slate-400 italic text-sm">
                          <Search size={40} className="opacity-10 mb-2" />
                          <p>Nenhum produto encontrado.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="p-4 bg-slate-50 border-t border-gray-100 text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
              Total de itens: {products.length}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductsManager;
