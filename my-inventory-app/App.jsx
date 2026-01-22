import React, { useState, useEffect } from 'react';
import { 
  Package, 
  ShoppingCart, 
  History, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  ChevronRight,
  LayoutDashboard,
  Box,
  User,
  X,
  BarChart3,
  TrendingUp,
  FileText,
  Users,
  Calendar,
  Layers,
  ArrowUpRight
} from 'lucide-react';

// Main Application Component
const App = () => {
  const [view, setView] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  // Mock Data: สินค้าในคลัง
  const inventory = [
    { id: 1, name: 'ครีมบำรุงผิวสูตรอ่อนโยน', category: 'Skincare', stock: 45, image: '🧴', color: 'bg-blue-100', price: 450 },
    { id: 2, name: 'เซรั่มวิตามินซีเข้มข้น', category: 'Skincare', stock: 12, image: '🧪', color: 'bg-orange-100', price: 890 },
    { id: 3, name: 'สบู่เหลวออร์แกนิค', category: 'Personal Care', stock: 30, image: '🧼', color: 'bg-green-100', price: 250 },
    { id: 4, name: 'แชมพูสูตรเย็น', category: 'Personal Care', stock: 18, image: '🧴', color: 'bg-teal-100', price: 320 },
    { id: 5, name: 'โลชั่นกันแดด SPF50', category: 'Skincare', stock: 5, image: '☀️', color: 'bg-yellow-100', price: 550 },
    { id: 6, name: 'ลิปบาล์มกลิ่นสตรอว์เบอร์รี่', category: 'Cosmetics', stock: 60, image: '💄', color: 'bg-pink-100', price: 120 },
  ];

  // Mock Data: รายการเบิกสินค้า
  const [requests, setRequests] = useState([
    { id: 'REQ-001', date: '2024-01-25', status: 'Approved', items: 2, requester: 'สมชาย วิบูลย์', details: [{name: 'ครีมบำรุงผิวสูตรอ่อนโยน', qty: 2, price: 450}] },
    { id: 'REQ-002', date: '2024-01-10', status: 'Approved', items: 1, requester: 'วิภาดา รักดี', details: [{name: 'เซรั่มวิตามินซีเข้มข้น', qty: 1, price: 890}] },
    { id: 'REQ-003', date: '2024-02-15', status: 'Approved', items: 5, requester: 'สมชาย วิบูลย์', details: [{name: 'สบู่เหลวออร์แกนิค', qty: 3, price: 250}, {name: 'แชมพูสูตรเย็น', qty: 2, price: 320}] },
    { id: 'REQ-004', date: '2024-02-05', status: 'Approved', items: 3, requester: 'ก้องเกียรติ มั่นคง', details: [{name: 'โลชั่นกันแดด SPF50', qty: 3, price: 550}] },
    { id: 'REQ-005', date: '2024-03-20', status: 'Pending', items: 1, requester: 'วิภาดา รักดี', details: [{name: 'ลิปบาล์มกลิ่นสตรอว์เบอร์รี่', qty: 1, price: 120}] },
    { id: 'REQ-006', date: '2024-03-22', status: 'Approved', items: 4, requester: 'สมชาย วิบูลย์', details: [{name: 'เซรั่มวิตามินซีเข้มข้น', qty: 4, price: 890}] },
  ]);

  const currentYear = new Date().getFullYear();
  
  // Dashboard Logic
  const ytdApproved = requests.filter(r => r.status === 'Approved' && r.date.startsWith(currentYear.toString()));
  const totalValueYTD = ytdApproved.reduce((acc, curr) => acc + curr.details.reduce((s, i) => s + (i.price * i.qty), 0), 0);
  const totalItemsYTD = ytdApproved.reduce((acc, curr) => acc + curr.items, 0);

  const monthlyData = Array(12).fill(0).map((_, i) => {
    const monthStr = (i + 1).toString().padStart(2, '0');
    const value = requests
      .filter(r => r.status === 'Approved' && r.date.startsWith(`${currentYear}-${monthStr}`))
      .reduce((acc, curr) => acc + curr.details.reduce((s, item) => s + (item.price * item.qty), 0), 0);
    return { 
      label: new Date(2024, i).toLocaleString('th-TH', { month: 'short' }), 
      value 
    };
  });

  // User Analysis Logic
  const userSummary = requests.reduce((acc, curr) => {
    if (curr.status !== 'Approved' || !curr.date.startsWith(currentYear.toString())) return acc;
    
    if (!acc[curr.requester]) {
      acc[curr.requester] = { 
        name: curr.requester, 
        totalItems: 0, 
        totalValue: 0, 
        count: 0,
        monthlyBreakdown: {} 
      };
    }

    const month = curr.date.split('-')[1];
    if (!acc[curr.requester].monthlyBreakdown[month]) {
      acc[curr.requester].monthlyBreakdown[month] = {};
    }

    curr.details.forEach(item => {
      const itemVal = item.price * item.qty;
      acc[curr.requester].totalItems += item.qty;
      acc[curr.requester].totalValue += itemVal;
      
      if (!acc[curr.requester].monthlyBreakdown[month][item.name]) {
        acc[curr.requester].monthlyBreakdown[month][item.name] = { qty: 0, value: 0 };
      }
      acc[curr.requester].monthlyBreakdown[month][item.name].qty += item.qty;
      acc[curr.requester].monthlyBreakdown[month][item.name].value += itemVal;
    });

    acc[curr.requester].count += 1;
    return acc;
  }, {});

  // Cart Operations
  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) return { ...item, quantity: Math.max(1, item.quantity + delta) };
      return item;
    }));
  };

  const handleSubmitRequest = (e) => {
    e.preventDefault();
    const newRequest = {
      id: `REQ-${String(requests.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending',
      items: cart.reduce((acc, curr) => acc + curr.quantity, 0),
      requester: 'สมชาย วิบูลย์',
      details: cart.map(item => ({ name: item.name, qty: item.quantity, price: item.price }))
    };
    setRequests([newRequest, ...requests]);
    setCart([]);
    setView('history');
  };

  const getMonthName = (m) => new Date(2024, parseInt(m) - 1).toLocaleString('th-TH', { month: 'long' });

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex">
      {/* Sidebar Navigation */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-200 p-6 space-y-8 sticky top-0 h-screen">
        <div className="flex items-center space-x-3 px-2">
          <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-200">
            <Package className="text-white w-6 h-6" />
          </div>
          <h1 className="font-bold text-xl tracking-tight text-indigo-900">SampleHub</h1>
        </div>

        <nav className="space-y-1 flex-1">
          <button onClick={() => setView('dashboard')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${view === 'dashboard' ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}><LayoutDashboard size={20} /><span>แดชบอร์ด</span></button>
          <button onClick={() => setView('inventory')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${view === 'inventory' ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}><Box size={20} /><span>คลังสินค้า</span></button>
          <button onClick={() => setView('report')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${view === 'report' ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}><Users size={20} /><span>รายงานวิเคราะห์</span></button>
          <button onClick={() => setView('history')} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${view === 'history' ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}><History size={20} /><span>ประวัติการเบิก</span></button>
        </nav>

        <div className="bg-slate-900 rounded-2xl p-4 text-white">
          <p className="text-[10px] opacity-50 mb-2 uppercase font-bold tracking-widest">Logged in as</p>
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-500 p-2 rounded-lg"><User size={16} /></div>
            <div><p className="font-bold text-sm leading-tight">Admin User</p><p className="text-[10px] opacity-50">Sales Manager</p></div>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">
            {view === 'dashboard' && 'ภาพรวมระบบ'}
            {view === 'inventory' && 'คลังสินค้า'}
            {view === 'report' && 'รายงานวิเคราะห์รายบุคคล'}
            {view === 'history' && 'ประวัติการเบิก'}
            {view === 'cart' && 'ยืนยันตะกร้า'}
          </h2>
          <div className="flex items-center space-x-4">
            <button onClick={() => setView('cart')} className="relative p-2.5 text-slate-600 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-all">
              <ShoppingCart size={20} />
              {cart.length > 0 && <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">{cart.length}</span>}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          {/* VIEW: DASHBOARD */}
          {view === 'dashboard' && (
            <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex items-center space-x-4">
                  <div className="bg-indigo-100 text-indigo-600 p-4 rounded-2xl"><TrendingUp size={24} /></div>
                  <div>
                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">มูลค่าเบิกรวม (YTD)</p>
                    <p className="text-2xl font-black text-slate-900">฿{totalValueYTD.toLocaleString()}</p>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex items-center space-x-4">
                  <div className="bg-emerald-100 text-emerald-600 p-4 rounded-2xl"><Box size={24} /></div>
                  <div>
                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">จำนวนชิ้นรวม (YTD)</p>
                    <p className="text-2xl font-black text-slate-900">{totalItemsYTD.toLocaleString()} <span className="text-sm font-normal">ชิ้น</span></p>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex items-center space-x-4">
                  <div className="bg-rose-100 text-rose-600 p-4 rounded-2xl"><Users size={24} /></div>
                  <div>
                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">ผู้แทนที่เบิกสินค้า</p>
                    <p className="text-2xl font-black text-slate-900">{Object.keys(userSummary).length} <span className="text-sm font-normal">ท่าน</span></p>
                  </div>
                </div>
              </div>

              {/* Monthly Value Chart */}
              <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-10">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">กราฟวิเคราะห์มูลค่ารายเดือน</h3>
                    <p className="text-slate-400 text-sm">เปรียบเทียบงบประมาณสินค้าตัวอย่างแต่ละเดือน</p>
                  </div>
                  <BarChart3 className="text-slate-200" size={32} />
                </div>
                <div className="flex items-end justify-between h-64 gap-3 pt-6">
                  {monthlyData.map((data, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center group">
                      <div className="relative w-full flex flex-col items-center h-full justify-end">
                        <div 
                          style={{ height: `${Math.max((data.value / 15000) * 100, 4)}%` }}
                          className={`w-full max-w-[45px] rounded-t-xl transition-all duration-700 group-hover:brightness-110 shadow-sm ${data.value > 0 ? 'bg-indigo-500' : 'bg-slate-50'}`}
                        >
                          {data.value > 0 && (
                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap font-bold">
                              ฿{data.value.toLocaleString()}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className="text-[10px] mt-4 font-black text-slate-400 uppercase tracking-tighter">{data.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: USER PERFORMANCE REPORT */}
          {view === 'report' && (
            <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-indigo-900 p-8 rounded-[40px] text-white overflow-hidden relative">
                <div className="relative z-10">
                  <span className="bg-white/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Performance Analysis</span>
                  <h2 className="text-3xl font-black mt-3 tracking-tight">สรุปยอดเบิกรายบุคคล (YTD)</h2>
                  <p className="text-indigo-200 text-sm mt-1">วิเคราะห์ยอดเบิกแยกตามช่วงเวลาและประเภทสินค้า</p>
                </div>
                <Users className="absolute right-[-20px] top-[-20px] text-white opacity-10" size={180} />
              </div>

              <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">ชื่อผู้แทน</th>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">ความถี่ (ครั้ง)</th>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">รวมชิ้น</th>
                      <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">มูลค่าสะสม (YTD)</th>
                      <th className="px-6 py-5"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {Object.values(userSummary).sort((a,b) => b.totalValue - a.totalValue).map((user, i) => (
                      <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-5">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-sm">{user.name.charAt(0)}</div>
                            <span className="font-bold text-slate-800">{user.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-center font-medium text-slate-500">{user.count}</td>
                        <td className="px-6 py-5 text-center font-black text-slate-700">{user.totalItems}</td>
                        <td className="px-6 py-5 text-right font-black text-indigo-600 text-lg">฿{user.totalValue.toLocaleString()}</td>
                        <td className="px-6 py-5 text-right">
                          <button onClick={() => setSelectedUser(user)} className="p-2 text-slate-300 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 rounded-xl transition-all"><ArrowUpRight size={20} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: INVENTORY SELECTION */}
          {view === 'inventory' && (
            <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">เลือกสินค้าตัวอย่าง</h2>
                <div className="relative w-full md:w-80">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input type="text" placeholder="ค้นหาสินค้า..." className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none text-sm transition-all shadow-sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {inventory.filter(i => i.name.includes(searchTerm)).map((item) => (
                  <div key={item.id} className="bg-white rounded-[32px] border border-slate-200 overflow-hidden hover:shadow-xl transition-all group">
                    <div className={`${item.color} h-40 flex items-center justify-center relative`}>
                      <span className="text-7xl group-hover:scale-110 transition-transform duration-500">{item.image}</span>
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-xl font-black text-indigo-600 text-xs shadow-sm">฿{item.price}</div>
                    </div>
                    <div className="p-6">
                      <h3 className="font-bold text-slate-800 h-12 line-clamp-2">{item.name}</h3>
                      <div className="flex items-center justify-between mt-4">
                        <span className="text-xl font-black text-slate-700">{item.stock} <span className="text-[10px] text-slate-400 font-bold uppercase">คงเหลือ</span></span>
                        <button onClick={() => addToCart(item)} className="bg-slate-900 text-white w-10 h-10 flex items-center justify-center rounded-xl transition-all active:scale-90 shadow-lg"><Plus size={20} /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW: SHOPPING CART */}
          {view === 'cart' && (
            <div className="max-w-xl mx-auto space-y-6">
              <h2 className="text-2xl font-black text-slate-900">ยืนยันการเบิกสินค้า</h2>
              {cart.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[40px] border-2 border-dashed border-slate-100">
                  <p className="text-slate-400 font-bold">ยังไม่มีสินค้าในตะกร้า</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    {cart.map(item => (
                      <div key={item.id} className="bg-white p-6 rounded-3xl border border-slate-200 flex items-center gap-4">
                        <div className={`${item.color} w-16 h-16 rounded-2xl flex items-center justify-center text-3xl`}>{item.image}</div>
                        <div className="flex-1 font-bold text-slate-800">{item.name}</div>
                        <div className="flex items-center bg-slate-50 rounded-xl p-1">
                          <button onClick={() => updateQuantity(item.id, -1)} className="p-1 text-slate-400 hover:text-slate-900"><Minus size={14}/></button>
                          <span className="w-8 text-center font-black">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} className="p-1 text-slate-400 hover:text-slate-900"><Plus size={14}/></button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button onClick={handleSubmitRequest} className="w-full bg-indigo-600 text-white py-5 rounded-[24px] font-black text-xl shadow-xl shadow-indigo-100 active:scale-95 transition-all">ส่งคำขอเบิกสินค้า</button>
                </>
              )}
            </div>
          )}

          {/* VIEW: REQUEST HISTORY */}
          {view === 'history' && (
             <div className="max-w-4xl mx-auto space-y-4 animate-in fade-in duration-300">
              <h2 className="text-2xl font-black text-slate-900 mb-6 tracking-tight">ประวัติการทำรายการ</h2>
              {requests.map(req => (
                <div key={req.id} className="bg-white p-6 rounded-3xl border border-slate-200 flex items-center justify-between hover:border-indigo-200 transition-all group">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-2xl ${req.status === 'Approved' ? 'bg-green-50 text-green-600' : 'bg-yellow-50 text-yellow-600'}`}>
                      {req.status === 'Approved' ? <CheckCircle2 size={24}/> : <Clock size={24}/>}
                    </div>
                    <div>
                      <h4 className="font-black text-slate-800 uppercase tracking-tight">{req.id} - {req.requester}</h4>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{req.date} • {req.items} รายการ</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-slate-800 text-lg">฿{req.details.reduce((s,i)=>s+(i.price*i.qty),0).toLocaleString()}</p>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${req.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {req.status === 'Approved' ? 'เสร็จสิ้น' : 'รออนุมัติ'}
                    </span>
                  </div>
                </div>
              ))}
             </div>
          )}
        </div>
      </main>

      {/* ANALYSIS MODAL: Monthly Breakdown by Product Type */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-4xl rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 rounded-3xl bg-indigo-600 text-white flex items-center justify-center text-xl font-black shadow-lg shadow-indigo-100">{selectedUser.name.charAt(0)}</div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900">{selectedUser.name}</h3>
                  <p className="text-slate-400 text-sm font-medium flex items-center gap-1"><Calendar size={14} /> รายละเอียดเบิกแยกรายเดือนและชนิดสินค้า</p>
                </div>
              </div>
              <button onClick={() => setSelectedUser(null)} className="p-3 bg-slate-50 hover:bg-slate-100 text-slate-400 rounded-2xl transition-all"><X size={24} /></button>
            </div>

            <div className="overflow-y-auto p-8 bg-slate-50/50 space-y-6 flex-1">
              {Object.keys(selectedUser.monthlyBreakdown).sort((a,b) => parseInt(a) - parseInt(b)).map((month) => {
                const monthItems = selectedUser.monthlyBreakdown[month];
                const monthTotalVal = Object.values(monthItems).reduce((sum, item) => sum + item.value, 0);
                
                return (
                  <div key={month} className="bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-sm">
                    <div className="px-6 py-4 bg-slate-900 flex justify-between items-center text-white">
                      <h4 className="font-black text-sm uppercase tracking-widest">{getMonthName(month)} {currentYear}</h4>
                      <span className="font-black text-indigo-400">฿{monthTotalVal.toLocaleString()}</span>
                    </div>
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-slate-50">
                          <th className="px-6 py-3 text-[10px] font-black text-slate-300 uppercase tracking-widest">ชนิดสินค้า</th>
                          <th className="px-6 py-3 text-[10px] font-black text-slate-300 uppercase tracking-widest text-center">จำนวน</th>
                          <th className="px-6 py-3 text-[10px] font-black text-slate-300 uppercase tracking-widest text-right">มูลค่ารวม</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {Object.entries(monthItems).map(([name, data], idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 font-bold text-slate-700 text-sm">{name}</td>
                            <td className="px-6 py-4 text-center font-black text-slate-600">{data.qty}</td>
                            <td className="px-6 py-4 text-right font-black text-slate-900">฿{data.value.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </div>

            <div className="p-8 bg-white border-t border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Value YTD</p>
                <p className="text-3xl font-black text-indigo-600 tracking-tight">฿{selectedUser.totalValue.toLocaleString()}</p>
              </div>
              <button onClick={() => setSelectedUser(null)} className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black hover:bg-slate-800 transition-all shadow-xl shadow-slate-200">ปิดหน้าต่าง</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App