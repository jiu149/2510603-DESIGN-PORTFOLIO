import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Mail, 
  Phone, 
  Image as ImageIcon, 
  Type as TypeIcon, 
  Save, 
  X,
  ChevronRight,
  LayoutGrid
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import Markdown from 'react-markdown';
import { PortfolioData, Category, PortfolioItem, PortfolioGroup, ArchiveEntry } from './types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const INITIAL_DATA: PortfolioData = {
  profile: {
    name: "디자이너 홍길동",
    intro: "안녕하세요, 데이터와 정보를 디자인하는 디자이너입니다. 복잡한 정보를 시각적으로 명확하게 전달하는 것에 가치를 둡니다.",
    email: "designer@example.com",
    phone: "010-1234-5678"
  },
  story: "디자인은 단순한 장식이 아니라, 복잡한 세상을 이해하기 쉬운 언어로 번역하는 과정이라고 믿습니다. 데이터 시각화와 정보 디자인을 통해 보이지 않는 흐름을 포착하고, 사용자에게 의미 있는 경험을 제공하는 것이 저의 목표입니다.\n\n2026년 현재, 저는 다양한 프로젝트를 통해 정보의 가치를 극대화하는 작업을 이어가고 있습니다. 이 포트폴리오는 그 여정의 기록이자, 앞으로 나아갈 방향에 대한 선언입니다.",
  archive: [],
  categories: [
    {
      id: 'cat-1',
      name: '데이터 시각화 & 정보 디자인',
      groups: [
        {
          id: 'group-1',
          name: '1주차: 기초 연구',
          items: [
            { id: 'item-1', type: 'text', content: '### 데이터 시각화 프로젝트\n데이터를 통해 인사이트를 도출하는 과정입니다.' },
            { id: 'item-2', type: 'image', content: 'https://picsum.photos/seed/dataviz/800/600', title: '연간 매출 분석 차트' },
            { id: 'item-3', type: 'text', content: '### 정보 디자인 원칙\n사용자가 정보를 가장 효율적으로 습득할 수 있는 구조를 설계합니다.' },
            { id: 'item-4', type: 'image', content: 'https://picsum.photos/seed/infodesign/800/600', title: '공공 서비스 인포그래픽' }
          ]
        }
      ]
    }
  ]
};

export default function App() {
  const [data, setData] = useState<PortfolioData>(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('portfolio-data') : null;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Migration check for new structure
        if (parsed.categories?.[0] && !parsed.categories[0].groups) {
          return INITIAL_DATA;
        }
        return parsed;
      } catch (e) {
        return INITIAL_DATA;
      }
    }
    return INITIAL_DATA;
  });
  
  const [view, setView] = useState<'home' | 'category' | 'about' | 'story' | 'archive'>('home');
  const [activeCategoryId, setActiveCategoryId] = useState<string>('');
  const [activeGroupId, setActiveGroupId] = useState<string>('');
  const [activeArchiveId, setActiveArchiveId] = useState<string>('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingStory, setIsEditingStory] = useState(false);
  const [isAddingArchive, setIsAddingArchive] = useState(false);
  const [editingArchiveId, setEditingArchiveId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<{ catId: string, groupId: string, itemId: string } | null>(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [isAddingGroup, setIsAddingGroup] = useState(false);
  const [editingCategoryNameId, setEditingCategoryNameId] = useState<string | null>(null);
  const [editingGroupNameId, setEditingGroupNameId] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newGroupName, setNewGroupName] = useState('');
  const [itemToDelete, setItemToDelete] = useState<{ catId: string, groupId: string, itemId: string } | null>(null);
  const [groupToDelete, setGroupToDelete] = useState<{ catId: string, groupId: string } | null>(null);

  useEffect(() => {
    localStorage.setItem('portfolio-data', JSON.stringify(data));
  }, [data]);

  const activeCategory = data.categories.find(c => c.id === activeCategoryId);
  const activeGroup = activeCategory?.groups.find(g => g.id === activeGroupId);
  const activeArchive = data.archive?.find(a => a.id === activeArchiveId);

  const handleTabClick = (targetView: 'about' | 'story' | 'archive') => {
    if (view === targetView) {
      setView('home');
    } else {
      setView(targetView);
      setActiveCategoryId('');
      setActiveGroupId('');
      setActiveArchiveId('');
    }
  };

  const handleCategoryClick = (id: string) => {
    if (view === 'category' && activeCategoryId === id && !activeGroupId) {
      setView('home');
      setActiveCategoryId('');
    } else {
      setView('category');
      setActiveCategoryId(id);
      setActiveGroupId('');
    }
  };

  const handleGroupClick = (id: string) => {
    setActiveGroupId(id);
  };

  const updateProfile = (field: keyof PortfolioData['profile'], value: string) => {
    setData(prev => ({
      ...prev,
      profile: { ...prev.profile, [field]: value }
    }));
  };

  const updateStory = (value: string) => {
    setData(prev => ({ ...prev, story: value }));
  };

  const addCategory = () => {
    if (!newCategoryName.trim()) return;
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: newCategoryName,
      groups: []
    };
    setData(prev => ({
      ...prev,
      categories: [...prev.categories, newCat]
    }));
    setNewCategoryName('');
    setIsAddingCategory(false);
  };

  const addGroup = () => {
    if (!newGroupName.trim() || !activeCategoryId) return;
    const newGrp: PortfolioGroup = {
      id: `group-${Date.now()}`,
      name: newGroupName,
      items: []
    };
    setData(prev => ({
      ...prev,
      categories: prev.categories.map(c => 
        c.id === activeCategoryId ? { ...c, groups: [...c.groups, newGrp] } : c
      )
    }));
    setNewGroupName('');
    setIsAddingGroup(false);
  };

  const updateCategoryName = (id: string, newName: string) => {
    setData(prev => ({
      ...prev,
      categories: prev.categories.map(c => c.id === id ? { ...c, name: newName } : c)
    }));
  };

  const updateGroupName = (catId: string, groupId: string, newName: string) => {
    setData(prev => ({
      ...prev,
      categories: prev.categories.map(c => 
        c.id === catId ? {
          ...c,
          groups: c.groups.map(g => g.id === groupId ? { ...g, name: newName } : g)
        } : c
      )
    }));
  };

  const deleteCategory = (id: string) => {
    if (window.confirm('이 카테고리를 삭제하시겠습니까?')) {
      setData(prev => ({
        ...prev,
        categories: prev.categories.filter(c => c.id !== id)
      }));
      if (activeCategoryId === id) {
        setActiveCategoryId('');
        setActiveGroupId('');
        setView('home');
      }
    }
  };

  const deleteGroup = (catId: string, groupId: string) => {
    if (window.confirm('이 주차/그룹을 삭제하시겠습니까?')) {
      setData(prev => ({
        ...prev,
        categories: prev.categories.map(c => 
          c.id === catId ? { ...c, groups: c.groups.filter(g => g.id !== groupId) } : c
        )
      }));
      if (activeGroupId === groupId) {
        setActiveGroupId('');
      }
      setGroupToDelete(null);
    }
  };

  const addItem = (type: 'text' | 'image') => {
    if (!activeCategoryId || !activeGroupId) return;
    const newItem: PortfolioItem = {
      id: `item-${Date.now()}`,
      type,
      content: type === 'text' ? '# 새로운 텍스트\n내용을 입력하세요.' : 'https://picsum.photos/seed/' + Date.now() + '/800/600',
      title: type === 'image' ? '이미지 제목' : undefined
    };
    setData(prev => ({
      ...prev,
      categories: prev.categories.map(c => 
        c.id === activeCategoryId ? {
          ...c,
          groups: c.groups.map(g => 
            g.id === activeGroupId ? { ...g, items: [...g.items, newItem] } : g
          )
        } : c
      )
    }));
    setEditingItem({ catId: activeCategoryId, groupId: activeGroupId, itemId: newItem.id });
  };

  const updateItem = (catId: string, groupId: string, itemId: string, updates: Partial<PortfolioItem>) => {
    setData(prev => ({
      ...prev,
      categories: prev.categories.map(c => 
        c.id === catId ? {
          ...c,
          groups: c.groups.map(g => 
            g.id === groupId ? {
              ...g,
              items: g.items.map(i => i.id === itemId ? { ...i, ...updates } : i)
            } : g
          )
        } : c
      )
    }));
  };

  const confirmDeleteItem = () => {
    if (!itemToDelete) return;
    const { catId, groupId, itemId } = itemToDelete;
    setData(prev => ({
      ...prev,
      categories: prev.categories.map(c => 
        c.id === catId ? {
          ...c,
          groups: c.groups.map(g => 
            g.id === groupId ? { ...g, items: g.items.filter(i => i.id !== itemId) } : g
          )
        } : c
      )
    }));
    setItemToDelete(null);
  };

  const addArchiveEntry = () => {
    const newEntry: ArchiveEntry = {
      id: `archive-${Date.now()}`,
      mainPhoto: 'https://picsum.photos/seed/' + Date.now() + '/1200/800',
      title: 'New Archive Entry',
      subPhotos: []
    };
    setData(prev => ({
      ...prev,
      archive: [...(prev.archive || []), newEntry]
    }));
    setEditingArchiveId(newEntry.id);
  };

  const updateArchiveEntry = (id: string, updates: Partial<ArchiveEntry>) => {
    setData(prev => ({
      ...prev,
      archive: prev.archive.map(a => a.id === id ? { ...a, ...updates } : a)
    }));
  };

  const deleteArchiveEntry = (id: string) => {
    if (window.confirm('이 아카이브를 삭제하시겠습니까?')) {
      setData(prev => ({
        ...prev,
        archive: prev.archive.filter(a => a.id !== id)
      }));
      if (activeArchiveId === id) setActiveArchiveId('');
    }
  };

  const addSubPhoto = (archiveId: string) => {
    const photoUrl = 'https://picsum.photos/seed/' + Date.now() + '/800/600';
    setData(prev => ({
      ...prev,
      archive: prev.archive.map(a => 
        a.id === archiveId ? { ...a, subPhotos: [...a.subPhotos, photoUrl] } : a
      )
    }));
  };

  const updateSubPhoto = (archiveId: string, index: number, photoUrl: string) => {
    setData(prev => ({
      ...prev,
      archive: prev.archive.map(a => 
        a.id === archiveId ? { 
          ...a, 
          subPhotos: a.subPhotos.map((p, i) => i === index ? photoUrl : p) 
        } : a
      )
    }));
  };

  const deleteSubPhoto = (archiveId: string, index: number) => {
    setData(prev => ({
      ...prev,
      archive: prev.archive.map(a => 
        a.id === archiveId ? { ...a, subPhotos: a.subPhotos.filter((_, i) => i !== index) } : a
      )
    }));
  };

  const titleText = "DESIGN PORTFOLIO";
  const titleWords = titleText.split(" ");

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      }
    }
  };

  const letterVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] as any }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        callback(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const pageTransition = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as any }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1A1A1A] font-sans overflow-x-hidden">
      {/* Deletion Confirmation Modal */}
      <AnimatePresence>
        {itemToDelete && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white p-8 rounded-none shadow-2xl max-w-sm w-full text-center space-y-6"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-none flex items-center justify-center mx-auto">
                <Trash2 size={32} />
              </div>
              <div>
                <h3 className="text-xl font-bold">항목 삭제</h3>
                <p className="text-[#888] mt-2 text-sm">정말로 이 항목을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.</p>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => setItemToDelete(null)}
                  className="flex-1 py-3 border border-[#E5E5E5] rounded-none font-bold text-sm hover:bg-[#F5F5F5] transition-all"
                >
                  취소
                </button>
                <button 
                  onClick={confirmDeleteItem}
                  className="flex-1 py-3 bg-red-500 text-white rounded-none font-bold text-sm hover:bg-red-600 transition-all shadow-lg shadow-red-200"
                >
                  삭제하기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Top Navigation */}
      <nav className="fixed top-0 left-0 right-0 h-20 bg-white/90 backdrop-blur-md border-b border-[#E5E5E5] z-50 px-8 flex items-center justify-between">
        <button 
          onClick={() => { setView('home'); setActiveCategoryId(''); }}
          className="text-lg font-black tracking-tighter uppercase"
        >
          Design Portfolio
        </button>
        <div className="flex gap-8">
          <button 
            onClick={() => handleTabClick('about')}
            className={cn(
              "text-xs font-bold uppercase tracking-widest transition-all",
              view === 'about' ? "text-[#1A1A1A] border-b-2 border-[#1A1A1A] pb-1" : "text-[#888] hover:text-[#1A1A1A]"
            )}
          >
            About Me
          </button>
          <button 
            onClick={() => handleTabClick('story')}
            className={cn(
              "text-xs font-bold uppercase tracking-widest transition-all",
              view === 'story' ? "text-[#1A1A1A] border-b-2 border-[#1A1A1A] pb-1" : "text-[#888] hover:text-[#1A1A1A]"
            )}
          >
            Story
          </button>
          <button 
            onClick={() => handleTabClick('archive')}
            className={cn(
              "text-xs font-bold uppercase tracking-widest transition-all",
              view === 'archive' ? "text-[#1A1A1A] border-b-2 border-[#1A1A1A] pb-1" : "text-[#888] hover:text-[#1A1A1A]"
            )}
          >
            Archive
          </button>
        </div>
      </nav>

      <main className="pt-20">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div 
              key="home"
              {...pageTransition}
              className="w-full"
            >
              {/* Hero Section */}
              <section className="h-[150vh] flex flex-col items-center justify-center text-center px-4">
                <motion.div 
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="flex flex-col items-center"
                >
                  {titleWords.map((word, wIdx) => (
                    <div key={wIdx} className="flex overflow-hidden">
                      {word.split("").map((char, cIdx) => (
                        <motion.span
                          key={cIdx}
                          variants={letterVariants}
                          className="text-[18vw] font-black uppercase leading-[0.85] tracking-tighter inline-block"
                        >
                          {char}
                        </motion.span>
                      ))}
                    </div>
                  ))}
                </motion.div>
                
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 2, duration: 1 }}
                  className="flex flex-col items-center gap-4 mt-24"
                >
                  <p className="text-xs font-bold uppercase tracking-[0.4em] text-[#888]">Scroll to explore</p>
                  <div className="w-px h-24 bg-[#E5E5E5]" />
                </motion.div>
              </section>

              {/* Categories Section */}
              <section className="max-w-5xl mx-auto px-8 py-32">
                <div className="flex justify-between items-end mb-16">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-[#888]">Selected Categories</h2>
                  <button 
                    onClick={() => setIsAddingCategory(true)}
                    className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest hover:text-emerald-600 transition-colors"
                  >
                    <Plus size={14} /> Add Category
                  </button>
                </div>

                <div className="flex flex-col gap-8">
                  {data.categories.map((cat, idx) => (
                    <motion.div
                      key={cat.id}
                      initial={{ y: 50, opacity: 0 }}
                      whileInView={{ y: 0, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1, duration: 0.8 }}
                      className="group relative h-48 bg-white border border-[#E5E5E5] rounded-none overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500"
                    >
                      <div className="absolute inset-0 p-10 flex items-center justify-between z-10">
                        <div className="flex-1">
                          {editingCategoryNameId === cat.id ? (
                            <input 
                              autoFocus
                              className="text-4xl font-bold bg-transparent border-b border-[#1A1A1A] outline-none w-full"
                              value={cat.name}
                              onChange={(e) => updateCategoryName(cat.id, e.target.value)}
                              onBlur={() => setEditingCategoryNameId(null)}
                              onKeyDown={(e) => e.key === 'Enter' && setEditingCategoryNameId(null)}
                            />
                          ) : (
                            <h3 className="text-4xl font-bold tracking-tight group-hover:translate-x-2 transition-transform duration-500">{cat.name}</h3>
                          )}
                          <p className="text-xs font-bold uppercase tracking-widest text-[#888] mt-2">{cat.groups.length} Sections</p>
                        </div>
                        
                        <div className="flex items-center gap-6">
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={(e) => { e.stopPropagation(); setEditingCategoryNameId(cat.id); }}
                              className="p-3 bg-white rounded-none shadow-md hover:bg-[#F5F5F5]"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); deleteCategory(cat.id); }}
                              className="p-3 bg-white rounded-none shadow-md hover:bg-red-50 text-red-500"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                          <button 
                            onClick={() => handleCategoryClick(cat.id)}
                            className="w-16 h-16 bg-[#1A1A1A] text-white rounded-none flex items-center justify-center group-hover:scale-110 transition-transform duration-500"
                          >
                            <ChevronRight size={24} />
                          </button>
                        </div>
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-r from-white via-transparent to-[#F9F9F9] opacity-50" />
                    </motion.div>
                  ))}
                  
                  {isAddingCategory && (
                    <motion.div 
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="h-48 border-2 border-dashed border-[#E5E5E5] rounded-none flex flex-col items-center justify-center p-12 gap-4"
                    >
                      <input 
                        autoFocus
                        className="w-full max-w-md p-4 border border-[#E5E5E5] rounded-none text-center text-xl font-bold"
                        placeholder="New Category Name"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addCategory()}
                      />
                      <div className="flex gap-2 w-full max-w-md">
                        <button onClick={addCategory} className="flex-1 py-3 bg-[#1A1A1A] text-white rounded-none font-bold">Create</button>
                        <button onClick={() => setIsAddingCategory(false)} className="flex-1 py-3 border border-[#E5E5E5] rounded-none font-bold">Cancel</button>
                      </div>
                    </motion.div>
                  )}
                </div>
              </section>

              <footer className="max-w-7xl mx-auto px-8 py-12 border-t border-[#E5E5E5] flex justify-between items-center">
                <p className="text-[10px] text-[#AAA] uppercase tracking-widest">© 2026 Portfolio</p>
                <div className="flex gap-6 text-[10px] text-[#AAA] uppercase tracking-widest font-bold">
                  <span>Seoul, KR</span>
                  <span>Independent Designer</span>
                </div>
              </footer>
            </motion.div>
          )}

          {view === 'category' && activeCategory && (
            <motion.div 
              key="category"
              {...pageTransition}
              className="max-w-5xl mx-auto px-8 py-20"
            >
              <div className="flex justify-between items-end border-b border-[#E5E5E5] pb-12 mb-12">
                <div>
                  <button 
                    onClick={() => {
                      if (activeGroupId) {
                        setActiveGroupId('');
                      } else {
                        setView('home');
                        setActiveCategoryId('');
                      }
                    }}
                    className="text-xs font-bold uppercase tracking-widest text-[#888] hover:text-[#1A1A1A] mb-4 flex items-center gap-2"
                  >
                    <ChevronRight size={14} className="rotate-180" /> {activeGroupId ? `Back to ${activeCategory.name}` : 'Back to Home'}
                  </button>
                  <h2 className="text-6xl font-black tracking-tighter">
                    {activeGroupId ? activeGroup?.name : activeCategory.name}
                  </h2>
                </div>
                
                {activeGroupId && (
                  <div className="flex gap-4">
                    <button 
                      onClick={() => addItem('text')}
                      className="w-14 h-14 flex items-center justify-center bg-white border border-[#E5E5E5] rounded-none hover:bg-[#F5F5F5] transition-all shadow-sm group/btn"
                      title="Add Text"
                    >
                      <TypeIcon size={24} className="text-[#555] group-hover/btn:text-[#1A1A1A]" />
                    </button>
                    <button 
                      onClick={() => addItem('image')}
                      className="w-14 h-14 flex items-center justify-center bg-[#1A1A1A] text-white rounded-none hover:bg-black transition-all shadow-lg group/btn"
                      title="Add Image"
                    >
                      <ImageIcon size={24} />
                    </button>
                  </div>
                )}
                
                {!activeGroupId && (
                  <button 
                    onClick={() => setIsAddingGroup(true)}
                    className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest hover:text-emerald-600 transition-colors"
                  >
                    <Plus size={14} /> Add Week/Group
                  </button>
                )}
              </div>

              {!activeGroupId ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {activeCategory.groups.map((group, idx) => (
                    <motion.div
                      key={group.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="group relative h-40 bg-white border border-[#E5E5E5] rounded-none overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer"
                      onClick={() => handleGroupClick(group.id)}
                    >
                      <div className="absolute inset-0 p-8 flex items-center justify-between">
                        <div>
                          {editingGroupNameId === group.id ? (
                            <input 
                              autoFocus
                              className="text-2xl font-bold bg-transparent border-b border-[#1A1A1A] outline-none"
                              value={group.name}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => updateGroupName(activeCategory.id, group.id, e.target.value)}
                              onBlur={() => setEditingGroupNameId(null)}
                              onKeyDown={(e) => e.key === 'Enter' && setEditingGroupNameId(null)}
                            />
                          ) : (
                            <h3 className="text-2xl font-bold tracking-tight">{group.name}</h3>
                          )}
                          <p className="text-xs font-bold uppercase tracking-widest text-[#888] mt-1">{group.items.length} Items</p>
                        </div>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={(e) => { e.stopPropagation(); setEditingGroupNameId(group.id); }}
                            className="p-2 bg-white rounded-none shadow-md hover:bg-[#F5F5F5]"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); deleteGroup(activeCategory.id, group.id); }}
                            className="p-2 bg-white rounded-none shadow-md hover:bg-red-50 text-red-500"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  
                  {isAddingGroup && (
                    <motion.div 
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="h-40 border-2 border-dashed border-[#E5E5E5] rounded-none flex flex-col items-center justify-center p-8 gap-4"
                    >
                      <input 
                        autoFocus
                        className="w-full p-3 border border-[#E5E5E5] rounded-none text-center font-bold"
                        placeholder="Group Name (e.g. Week 1)"
                        value={newGroupName}
                        onChange={(e) => setNewGroupName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addGroup()}
                      />
                      <div className="flex gap-2 w-full">
                        <button onClick={addGroup} className="flex-1 py-2 bg-[#1A1A1A] text-white rounded-none font-bold text-sm">Create</button>
                        <button onClick={() => setIsAddingGroup(false)} className="flex-1 py-2 border border-[#E5E5E5] rounded-none font-bold text-sm">Cancel</button>
                      </div>
                    </motion.div>
                  )}
                </div>
              ) : (
                <div className="space-y-16">
                  <AnimatePresence mode="popLayout">
                    {activeGroup?.items.map((item) => (
                      <motion.div 
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        key={item.id} 
                        className="group relative bg-white border border-[#E5E5E5] rounded-none overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300"
                      >
                        <div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                          <button 
                            onClick={() => setEditingItem({ catId: activeCategory.id, groupId: activeGroup.id, itemId: item.id })}
                            className="p-3 bg-white/90 backdrop-blur shadow-md rounded-none hover:bg-white text-[#1A1A1A]"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button 
                            onClick={() => setItemToDelete({ catId: activeCategory.id, groupId: activeGroup.id, itemId: item.id })}
                            className="p-3 bg-white/90 backdrop-blur shadow-md rounded-none hover:bg-red-50 text-red-500"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>

                        {editingItem?.itemId === item.id ? (
                          <div className="p-12 space-y-6 bg-[#F9F9F9]">
                            <div className="flex justify-between items-center mb-4">
                              <h3 className="font-bold text-xs uppercase tracking-widest text-[#888]">Editing {item.type}</h3>
                              <button onClick={() => setEditingItem(null)} className="p-2 hover:bg-[#EEE] rounded-none"><X size={20}/></button>
                            </div>
                            {item.type === 'image' && (
                              <div className="space-y-6">
                                <div>
                                  <label className="block text-[10px] font-bold uppercase text-[#AAA] mb-2">Image</label>
                                  <div className="flex gap-4">
                                    <input 
                                      className="flex-1 p-4 border border-[#E5E5E5] rounded-none text-sm"
                                      placeholder="Image URL"
                                      value={item.content}
                                      onChange={(e) => updateItem(activeCategory.id, activeGroup.id, item.id, { content: e.target.value })}
                                    />
                                    <label className="px-6 py-4 bg-white border border-[#E5E5E5] rounded-none font-bold text-sm cursor-pointer hover:bg-[#F5F5F5] transition-all">
                                      Upload
                                      <input 
                                        type="file" 
                                        className="hidden" 
                                        accept="image/*"
                                        onChange={(e) => handleFileUpload(e, (url) => updateItem(activeCategory.id, activeGroup.id, item.id, { content: url }))}
                                      />
                                    </label>
                                  </div>
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold uppercase text-[#AAA] mb-2">Title</label>
                                  <input 
                                    className="w-full p-4 border border-[#E5E5E5] rounded-none text-sm"
                                    value={item.title || ''}
                                    onChange={(e) => updateItem(activeCategory.id, activeGroup.id, item.id, { title: e.target.value })}
                                  />
                                </div>
                              </div>
                            )}
                            {item.type === 'text' && (
                              <div>
                                <label className="block text-[10px] font-bold uppercase text-[#AAA] mb-2">Markdown Content</label>
                                <textarea 
                                  className="w-full p-4 border border-[#E5E5E5] rounded-none text-sm min-h-[300px] font-mono leading-relaxed"
                                  value={item.content}
                                  onChange={(e) => updateItem(activeCategory.id, activeGroup.id, item.id, { content: e.target.value })}
                                />
                              </div>
                            )}
                            <button 
                              onClick={() => setEditingItem(null)}
                              className="w-full py-4 bg-[#1A1A1A] text-white rounded-none font-bold text-sm shadow-xl hover:bg-black transition-all"
                            >
                              Save Changes
                            </button>
                          </div>
                        ) : (
                          <div className="p-0">
                            {item.type === 'image' ? (
                              <div className="space-y-0">
                                <img 
                                  src={item.content} 
                                  alt={item.title} 
                                  className="w-full h-auto object-cover max-h-[800px]"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="p-12 border-t border-[#E5E5E5]">
                                  <h3 className="text-2xl font-bold tracking-tight">{item.title}</h3>
                                </div>
                              </div>
                            ) : (
                              <div className="p-16 prose prose-slate max-w-none prose-headings:tracking-tighter prose-p:text-lg">
                                <Markdown>{item.content}</Markdown>
                              </div>
                            )}
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}

          {view === 'about' && (
            <motion.div 
              key="about"
              {...pageTransition}
              className="max-w-4xl mx-auto px-8 py-32"
            >
              <div className="flex justify-between items-start mb-16">
                <h2 className="text-7xl font-black tracking-tighter">About Me</h2>
                <button 
                  onClick={() => setIsEditingProfile(!isEditingProfile)}
                  className="p-4 bg-white border border-[#E5E5E5] rounded-none shadow-sm hover:bg-[#F5F5F5] transition-all"
                >
                  {isEditingProfile ? <Save size={20} className="text-emerald-600" /> : <Edit2 size={20} />}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                <div className="space-y-8">
                  {isEditingProfile ? (
                    <div className="space-y-6">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-[#AAA] mb-2">Name</label>
                        <input 
                          className="w-full p-4 border border-[#E5E5E5] rounded-none text-2xl font-bold"
                          value={data.profile.name}
                          onChange={(e) => updateProfile('name', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-[#AAA] mb-2">Introduction</label>
                        <textarea 
                          className="w-full p-4 border border-[#E5E5E5] rounded-none text-lg min-h-[200px] leading-relaxed"
                          value={data.profile.intro}
                          onChange={(e) => updateProfile('intro', e.target.value)}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      <h3 className="text-4xl font-bold tracking-tight">{data.profile.name}</h3>
                      <p className="text-xl text-[#555] leading-relaxed">{data.profile.intro}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-12">
                  <div className="space-y-6">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-[#888]">Contact</h4>
                    {isEditingProfile ? (
                      <div className="space-y-4">
                        <div className="flex items-center gap-4 p-4 bg-white border border-[#E5E5E5] rounded-none">
                          <Mail size={18} className="text-[#888]" />
                          <input 
                            className="flex-1 outline-none font-medium"
                            value={data.profile.email}
                            onChange={(e) => updateProfile('email', e.target.value)}
                          />
                        </div>
                        <div className="flex items-center gap-4 p-4 bg-white border border-[#E5E5E5] rounded-none">
                          <Phone size={18} className="text-[#888]" />
                          <input 
                            className="flex-1 outline-none font-medium"
                            value={data.profile.phone}
                            onChange={(e) => updateProfile('phone', e.target.value)}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-center gap-4 p-6 bg-white border border-[#E5E5E5] rounded-none shadow-sm">
                          <div className="w-10 h-10 bg-[#F5F5F5] rounded-none flex items-center justify-center">
                            <Mail size={18} />
                          </div>
                          <span className="text-lg font-medium">{data.profile.email}</span>
                        </div>
                        <div className="flex items-center gap-4 p-6 bg-white border border-[#E5E5E5] rounded-none shadow-sm">
                          <div className="w-10 h-10 bg-[#F5F5F5] rounded-none flex items-center justify-center">
                            <Phone size={18} />
                          </div>
                          <span className="text-lg font-medium">{data.profile.phone}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'story' && (
            <motion.div 
              key="story"
              {...pageTransition}
              className="max-w-4xl mx-auto px-8 py-32"
            >
              <div className="flex justify-between items-start mb-16">
                <h2 className="text-7xl font-black tracking-tighter">My Story</h2>
                <button 
                  onClick={() => setIsEditingStory(!isEditingStory)}
                  className="p-4 bg-white border border-[#E5E5E5] rounded-none shadow-sm hover:bg-[#F5F5F5] transition-all"
                >
                  {isEditingStory ? <Save size={20} className="text-emerald-600" /> : <Edit2 size={20} />}
                </button>
              </div>

              {isEditingStory ? (
                <div className="space-y-6">
                  <label className="block text-[10px] font-bold uppercase text-[#AAA] mb-2">Edit Story (Markdown)</label>
                  <textarea 
                    className="w-full p-8 border border-[#E5E5E5] rounded-none text-xl min-h-[400px] leading-relaxed font-sans"
                    value={data.story}
                    onChange={(e) => updateStory(e.target.value)}
                  />
                  <button 
                    onClick={() => setIsEditingStory(false)}
                    className="w-full py-4 bg-[#1A1A1A] text-white rounded-none font-bold text-sm shadow-xl hover:bg-black transition-all"
                  >
                    Save Story
                  </button>
                </div>
              ) : (
                <div className="prose prose-slate max-w-none prose-p:text-xl prose-p:leading-relaxed text-[#555]">
                  <Markdown>{data.story}</Markdown>
                </div>
              )}
            </motion.div>
          )}
          {view === 'archive' && (
            <motion.div 
              key="archive"
              {...pageTransition}
              className="max-w-6xl mx-auto px-8 py-32"
            >
              <div className="flex justify-between items-start mb-16">
                <div>
                  {activeArchiveId && (
                    <button 
                      onClick={() => setActiveArchiveId('')}
                      className="text-xs font-bold uppercase tracking-widest text-[#888] hover:text-[#1A1A1A] mb-4 flex items-center gap-2"
                    >
                      <ChevronRight size={14} className="rotate-180" /> Back to Archive
                    </button>
                  )}
                  <h2 className="text-7xl font-black tracking-tighter">
                    {activeArchiveId ? activeArchive?.title : 'Archive'}
                  </h2>
                </div>
                {!activeArchiveId && (
                  <button 
                    onClick={addArchiveEntry}
                    className="p-4 bg-white border border-[#E5E5E5] rounded-none shadow-sm hover:bg-[#F5F5F5] transition-all"
                  >
                    <Plus size={20} />
                  </button>
                )}
              </div>

              {!activeArchiveId ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {data.archive?.map((entry) => (
                    <motion.div
                      key={entry.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="group relative aspect-[4/3] bg-white border border-[#E5E5E5] rounded-none overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer"
                      onClick={() => setActiveArchiveId(entry.id)}
                    >
                      <img 
                        src={entry.mainPhoto} 
                        alt={entry.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-8">
                        <h3 className="text-white text-2xl font-bold tracking-tight">{entry.title}</h3>
                        <p className="text-white/80 text-xs font-bold uppercase tracking-widest mt-2">{entry.subPhotos.length} Additional Photos</p>
                      </div>
                      <div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setEditingArchiveId(entry.id); }}
                          className="p-3 bg-white/90 backdrop-blur shadow-md rounded-none hover:bg-white text-[#1A1A1A]"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); deleteArchiveEntry(entry.id); }}
                          className="p-3 bg-white/90 backdrop-blur shadow-md rounded-none hover:bg-red-50 text-red-500"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>

                      {editingArchiveId === entry.id && (
                        <div 
                          className="absolute inset-0 bg-white/95 backdrop-blur p-8 flex flex-col gap-4 z-20"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex justify-between items-center">
                            <h4 className="text-xs font-bold uppercase tracking-widest text-[#888]">Edit Entry</h4>
                            <button onClick={() => setEditingArchiveId(null)}><X size={20}/></button>
                          </div>
                          <input 
                            className="w-full p-4 border border-[#E5E5E5] rounded-none text-sm"
                            placeholder="Title"
                            value={entry.title}
                            onChange={(e) => updateArchiveEntry(entry.id, { title: e.target.value })}
                          />
                          <div className="flex gap-2">
                            <input 
                              className="flex-1 p-4 border border-[#E5E5E5] rounded-none text-sm"
                              placeholder="Main Photo URL"
                              value={entry.mainPhoto}
                              onChange={(e) => updateArchiveEntry(entry.id, { mainPhoto: e.target.value })}
                            />
                            <label className="px-4 py-4 bg-white border border-[#E5E5E5] rounded-none font-bold text-xs cursor-pointer hover:bg-[#F5F5F5] transition-all flex items-center">
                              Upload
                              <input 
                                type="file" 
                                className="hidden" 
                                accept="image/*"
                                onChange={(e) => handleFileUpload(e, (url) => updateArchiveEntry(entry.id, { mainPhoto: url }))}
                              />
                            </label>
                          </div>
                          <button 
                            onClick={() => setEditingArchiveId(null)}
                            className="w-full py-4 bg-[#1A1A1A] text-white rounded-none font-bold text-sm"
                          >
                            Save
                          </button>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="space-y-16">
                  {/* Main Photo Display */}
                  <div className="flex flex-col items-center">
                    <div className="relative group max-w-4xl w-full">
                      <img 
                        src={activeArchive?.mainPhoto} 
                        alt={activeArchive?.title} 
                        className="w-full h-auto rounded-none shadow-2xl"
                        referrerPolicy="no-referrer"
                      />
                      <button 
                        onClick={() => setEditingArchiveId(activeArchiveId)}
                        className="absolute top-6 right-6 p-4 bg-white/90 backdrop-blur shadow-xl rounded-none opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Edit2 size={20} />
                      </button>
                    </div>
                  </div>

                  {/* Sub Photos Section */}
                  <div className="space-y-8">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-[#888]">Additional Photos</h3>
                      <div className="flex gap-2">
                        <label className="p-3 bg-white border border-[#E5E5E5] rounded-none shadow-sm hover:bg-[#F5F5F5] transition-all cursor-pointer">
                          <Plus size={18} />
                          <input 
                            type="file" 
                            className="hidden" 
                            accept="image/*"
                            onChange={(e) => handleFileUpload(e, (url) => {
                              setData(prev => ({
                                ...prev,
                                archive: prev.archive.map(a => 
                                  a.id === activeArchiveId ? { ...a, subPhotos: [...a.subPhotos, url] } : a
                                )
                              }));
                            })}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-6 justify-center">
                      {activeArchive?.subPhotos.map((photo, idx) => (
                        <div key={idx} className="relative group w-64 aspect-square">
                          <img 
                            src={photo} 
                            alt={`Sub ${idx}`} 
                            className="w-full h-full object-cover rounded-none shadow-md group-hover:shadow-xl transition-all"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <label className="p-2 bg-white/90 backdrop-blur shadow-md rounded-none hover:bg-white cursor-pointer">
                              <Edit2 size={14} />
                              <input 
                                type="file" 
                                className="hidden" 
                                accept="image/*"
                                onChange={(e) => handleFileUpload(e, (url) => updateSubPhoto(activeArchiveId, idx, url))}
                              />
                            </label>
                            <button 
                              onClick={() => deleteSubPhoto(activeArchiveId, idx)}
                              className="p-2 bg-white/90 backdrop-blur shadow-md rounded-none hover:bg-red-50 text-red-500"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
