
import React, { useState, useRef, useEffect, memo } from 'react';
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import type { Recipe, LanguageCode } from '../types.ts';
// Cleaned up imports: removed ChefHatIcon, ShareIcon, StarIcon, TagIcon, TwitterIcon, WhatsAppIcon, EnvelopeIcon, LinkIcon, PencilSquareIcon, AdjustmentsIcon, StopCircleIcon
import { ClockIcon, ListIcon, BookOpenIcon, CheckIcon, ChartPieIcon, HeartIcon, TrashIcon, DownloadIcon, LightBulbIcon, PlayIcon, ChevronLeftIcon, ChevronRightIcon, XMarkIcon, SpeakerWaveIcon, SpeakerXMarkIcon, SparklesIcon } from './icons.tsx';

interface RecipeCardProps {
  recipe: Recipe;
  isSaved?: boolean;
  onToggleSave?: (recipe: Recipe) => void;
  onDelete?: (recipeId: string) => void;
  onRate?: (rating: number) => void;
  onCategoryChange?: (category: string) => void;
  onNoteChange?: (note: string) => void;
  onTipsChange?: (tips: string[]) => void;
  onGenerateVariation?: (variationType: string) => void;
}

const LABELS: Record<LanguageCode, Record<string, string>> = {
    en: { prep: 'Prep', cook: 'Cook', nutrition: 'Nutrition per serving', ingredients: 'Ingredients', instructions: 'Instructions', calories: 'Calories', protein: 'Protein', carbs: 'Carbs', fats: 'Fats', rate: 'Rate', enjoy: 'Enjoy your meal!', protips: "Chef's Pro Tips" },
    es: { prep: 'Prep', cook: 'Cocción', nutrition: 'Nutrición por porción', ingredients: 'Ingredientes', instructions: 'Instrucciones', calories: 'Calorías', protein: 'Proteína', carbs: 'Carbohidratos', fats: 'Grasas', rate: 'Calificar', enjoy: '¡Buen provecho!', protips: "Consejos del Chef" },
    fr: { prep: 'Prép', cook: 'Cuisson', nutrition: 'Nutrition par portion', ingredients: 'Ingrédients', instructions: 'Instructions', calories: 'Calories', protein: 'Protéines', carbs: 'Glucides', fats: 'Lipides', rate: 'Évaluer', enjoy: 'Bon appétit !', protips: "Conseils du Chef" },
    de: { prep: 'Vorb', cook: 'Kochen', nutrition: 'Nährwerte pro Portion', ingredients: 'Zutaten', instructions: 'Anleitung', calories: 'Kalorien', protein: 'Eiweiß', carbs: 'Kohlenhydrate', fats: 'Fett', rate: 'Bewerten', enjoy: 'Guten Appetit!', protips: "Profi-Tipps" },
    it: { prep: 'Prep', cook: 'Cottura', nutrition: 'Valori nutrizionali', ingredients: 'Ingredienti', instructions: 'Istruzioni', calories: 'Calorie', protein: 'Proteine', carbs: 'Carboidrati', fats: 'Grassi', rate: 'Valuta', enjoy: 'Buon appetito!', protips: "Consigli dello Chef" },
    pt: { prep: 'Prep', cook: 'Cozinhar', nutrition: 'Nutrição por porção', ingredients: 'Ingredientes', instructions: 'Instruções', calories: 'Calorias', protein: 'Proteína', carbs: 'Carbohydratos', fats: 'Gorduras', rate: 'Avaliar', enjoy: 'Bom apetite!', protips: "Dicas do Chef" },
    ru: { prep: 'Подготовка', cook: 'Готовка', nutrition: 'Питательность', ingredients: 'Ингредиенты', instructions: 'Инструкции', calories: 'Калории', protein: 'Белки', carbs: 'Углеводы', fats: 'Жиры', rate: 'Оценить', enjoy: 'Приятного аппетита!', protips: "Советы шеф-повара" },
    jp: { prep: '準備', cook: '調理', nutrition: '1人分あたりの栄養素', ingredients: '材料', instructions: '作り方', calories: 'カロリー', protein: 'タンパク質', carbs: '炭水化物', fats: '脂質', rate: '評価', enjoy: '召し上がれ！', protips: "シェフのコツ" },
    ko: { prep: '준비', cook: '요리', nutrition: '영양 성분', ingredients: '재료', instructions: '조리법', calories: 'カロリー', protein: '단백질', carbs: '탄수화물', fats: '지방', rate: '평가', enjoy: '맛있게 드세요!', protips: "셰프의 팁" },
    zh: { prep: '准备', cook: '烹饪', nutrition: '每份营养', ingredients: '配料', instructions: '步骤', calories: '卡路里', protein: '蛋白质', carbs: '炭水化物', fats: '脂肪', rate: '评分', enjoy: '请享用！', protips: "大厨贴士" },
    hi: { prep: 'तैयारी', cook: 'पकाने का समय', nutrition: 'पोषण प्रति सर्विंग', ingredients: 'सामग्री', instructions: 'निर्देश', calories: 'कैلوरी', protein: 'प्रोटीन', carbs: 'कार्ब्स', fats: 'वसा', rate: 'मूल्यांकन', enjoy: 'भोजन का आनंद लें!', protips: "शेफ के सुझाव" },
    bn: { prep: 'প্রস্তুতি', cook: 'রান্না', nutrition: 'প্রতি পরিবেশন পুষ্টি', ingredients: 'উপকরণ', instructions: 'নির্দেশাবলী', calories: 'ক্যালোরি', protein: 'প্রোটিন', carbs: 'কার্বস', fats: 'চর্বি', rate: 'রেটিং', enjoy: 'খাবারটি উপভোগ করুন!', protips: "শেফ টিপস" },
    ta: { prep: 'தயாரிப்பு', cook: 'சமையல்', nutrition: 'ஊட்டச்சத்து', ingredients: 'தேவையான பொருட்கள்', instructions: 'செய்முறை', calories: 'கலோரிகள்', protein: 'புரதம்', carbs: 'மாவுச்சத்து', fats: 'கொழுப்பு', rate: 'மதிப்பிடு', enjoy: 'உணவை அனுபவிக்கவும்!', protips: "சமையல் குறிப்புகள்" },
    te: { prep: 'తయారీ', cook: 'వంట సమయం', nutrition: 'పోషకాహారం', ingredients: 'కావలసినవి', instructions: 'తయారీ విధానం', calories: 'కేలరీలు', protein: 'ప్రోటీన్', carbs: 'పిండి పదార్థాలు', fats: 'కొవ్వులు', rate: 'రేట్ చేయండి', enjoy: 'భోజనాన్ని ఆస్వాదించండి!', protips: "వంట చిట్కాలు" },
    ar: { prep: 'تحضير', cook: 'طبخ', nutrition: 'تغذية', ingredients: 'مكونات', instructions: 'تعليمات', calories: 'سعرات', protein: 'بروتين', carbs: 'كربوهيدرات', fats: 'دهون', rate: 'قيم', enjoy: 'بالهناء والشفاء!', protips: "نصائح الشيف" },
    id: { prep: 'Persiapan', cook: 'Masak', nutrition: 'Nutrisi per porsi', ingredients: 'Bahan', instructions: 'Instruksi', calories: 'Kalori', protein: 'Protein', carbs: 'Karbohidrat', fats: 'Lemak', rate: 'Nilai', enjoy: 'Selamat makan!', protips: "Tips Koki" },
    tr: { prep: 'Hazırlık', cook: 'Pişirme', nutrition: 'Porsiyon başına besin', ingredients: 'Malzemeler', instructions: 'Talimatlar', calories: 'Kalori', protein: 'Protein', carbs: 'Karbonhidrat', fats: 'Yağ', rate: 'Puanla', enjoy: 'Afiyet olsun!', protips: "Şefin İpuçları" },
    vi: { prep: 'Chuẩn bị', cook: 'Nấu', nutrition: 'Dinh dưỡng mỗi khẩu phần', ingredients: 'Thành phần', instructions: 'Hướng dẫn', calories: 'Calo', protein: 'Chất đạm', carbs: 'Carb', fats: 'Chất béo', rate: 'Đánh giá', enjoy: 'Chúc ngon miệng!', protips: "Mẹo Đầu Bếp" },
    th: { prep: 'เตรียม', cook: 'ปรุง', nutrition: 'โภชนาการ', ingredients: 'ส่วนผสม', instructions: 'วิธีทำ', calories: 'แคลอรี่', protein: 'โปรตีน', carbs: 'คาร์บ', fats: 'ไขมัน', rate: 'ให้คะแนน', enjoy: 'ขอให้เจริญอาหาร!', protips: "เคล็ดลับจากเชฟ" },
    nl: { prep: 'Voorb.', cook: 'Koken', nutrition: 'Voedingswaarde', ingredients: 'Ingrediënten', instructions: 'Instructies', calories: 'Calorieën', protein: 'Eiwit', carbs: 'Koolhydraten', fats: 'Vet', rate: 'Beoordeel', enjoy: 'Eet smakelijk!', protips: "Chef-tips" },
    pl: { prep: 'Przyg.', cook: 'Gotowanie', nutrition: 'Wartości odżywcze', ingredients: 'Składniki', instructions: 'Instrukcje', calories: 'Kalorie', protein: 'Białko', carbs: 'Węglowodany', fats: 'Tłuszcz', rate: 'Oceń', enjoy: 'Smacznego!', protips: "Wskazówki szefa" },
    sv: { prep: 'Förb.', cook: 'Tillagning', nutrition: 'Näringsvärde', ingredients: 'Ingredienser', instructions: 'Instruktioner', calories: 'Kalorier', protein: 'Protein', carbs: 'Kohlenhydrate', fats: 'Fett', rate: 'Betygsätt', enjoy: 'Smaklig måltid!', protips: "Chefstips" },
    el: { prep: 'Προετ.', cook: 'Μαγείρεμα', nutrition: 'Διατροφική αξία', ingredients: 'Υλικά', instructions: 'Οδηγίες', calories: 'Θερμίδες', protein: 'Πρωτεΐνη', carbs: 'Υδατάνχρακες', fats: 'Λιπαρά', rate: 'Αξιολόγηση', enjoy: 'Καλή όρεξη!', protips: "Συμβουλές Chef" },
    he: { prep: 'הכנה', cook: 'בישול', nutrition: 'ערכים תזונתיים', ingredients: 'מרכיבים', instructions: 'הוראות', calories: 'קלוריות', protein: 'חלבון', carbs: 'פחמימות', fats: 'שומן', rate: 'דרג', enjoy: 'בתיאבון!', protips: "טיפים של שף" },
};

const Typewriter = ({ text }: { text: string }) => {
    const [displayedText, setDisplayedText] = useState('');
    const [isComplete, setIsComplete] = useState(false);

    useEffect(() => {
        setDisplayedText('');
        setIsComplete(false);
        let index = 0;
        const interval = setInterval(() => {
            if (index < text.length) {
                const increment = Math.random() > 0.4 ? 2 : 1;
                setDisplayedText(prev => prev + text.slice(index, index + increment));
                index += increment;
            } else {
                setIsComplete(true);
                clearInterval(interval);
            }
        }, 10); // Ultra fast typewriter
        return () => clearInterval(interval);
    }, [text]);

    return (
        <span className="leading-tight">
            {displayedText}
            {!isComplete && (
                <span className="inline-block w-2 h-8 ml-1 bg-cyan-500 animate-pulse align-middle" />
            )}
        </span>
    );
};

const RecipeCardComponent: React.FC<RecipeCardProps> = ({ recipe, isSaved = false, onToggleSave, onDelete, onRate, onCategoryChange, onNoteChange, onTipsChange, onGenerateVariation }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isCookMode, setIsCookMode] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<boolean[]>([]);
  const [animDirection, setAnimDirection] = useState<'next' | 'prev'>('next');
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const labels = LABELS[recipe.language] || LABELS.en;

  useEffect(() => {
    setCompletedSteps(new Array(recipe.instructions.length).fill(false));
    setIsCookMode(false);
    setIsFinished(false);
    setCurrentStep(0);
    setAnimDirection('next');
    setIsVoiceEnabled(false);
  }, [recipe.id, recipe.instructions.length]);

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
    }
  };

  const speakInstruction = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    stopSpeaking();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = recipe.language;
    utterance.rate = 1.1; // Slightly faster for efficiency
    window.speechSynthesis.speak(utterance);
  };

  const toggleVoice = () => {
    const newState = !isVoiceEnabled;
    setIsVoiceEnabled(newState);
    if (newState) speakInstruction(recipe.instructions[currentStep]);
    else stopSpeaking();
  };

  const handleDownload = async () => {
    if (!cardRef.current || isDownloading) return;
    setIsDownloading(true);
    try {
      const canvas = await html2canvas(cardRef.current, { scale: 1.5, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      pdf.addImage(imgData, 'PNG', 10, 10, 190, (canvas.height * 190) / canvas.width);
      pdf.save(`${recipe.recipeName.replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleNextStep = () => {
    setAnimDirection('next');
    const newCompleted = [...completedSteps];
    newCompleted[currentStep] = true;
    setCompletedSteps(newCompleted);

    if (currentStep < recipe.instructions.length - 1) {
      const nextIdx = currentStep + 1;
      setCurrentStep(nextIdx);
      if (isVoiceEnabled) speakInstruction(recipe.instructions[nextIdx]);
    } else {
        setIsFinished(true);
    }
  };

  const handlePrevStep = () => {
    setAnimDirection('prev');
    if (currentStep > 0) {
      const prevIdx = currentStep - 1;
      setCurrentStep(prevIdx);
      if (isVoiceEnabled) speakInstruction(recipe.instructions[prevIdx]);
    }
  };

  return (
    <article ref={cardRef} className="bg-white dark:bg-slate-800/95 rounded-[2.5rem] overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 backdrop-blur-xl animate-fade-in transition-all duration-300">
      
      {/* High-Impact Image Area */}
      <div className="w-full h-64 sm:h-80 md:h-[32rem] relative overflow-hidden group bg-slate-100 dark:bg-slate-900">
        {!recipe.imageUrl ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4">
                <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest text-[10px] animate-pulse">Master Chef is Painting...</p>
            </div>
        ) : (
            <img 
                src={recipe.imageUrl} 
                alt={recipe.recipeName}
                loading="lazy"
                className="w-full h-full object-cover transform transition-transform duration-[2.5s] group-hover:scale-110"
                crossOrigin="anonymous"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1543353071-87d333974d82?q=80&w=1200&auto=format&fit=crop';
                }}
            />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent"></div>
        <div className="absolute top-6 right-6 flex gap-3 pdf-exclude">
             {onToggleSave && (
                <button 
                    onClick={() => onToggleSave(recipe)}
                    className="p-4 bg-white/10 backdrop-blur-xl text-white rounded-2xl hover:bg-white/20 transition-all active:scale-95 border border-white/20 shadow-2xl"
                    aria-label="Save recipe"
                >
                    <HeartIcon className={`w-7 h-7 ${isSaved ? "text-red-500 fill-red-500" : "text-white"}`} filled={isSaved} />
                </button>
             )}
         </div>
      </div>
      
      <div className="p-8 sm:p-12 relative">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8 mb-12">
            <div className="flex-1">
                 <h2 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-950 dark:text-white mb-4 tracking-tighter uppercase leading-[0.9]">
                    {recipe.recipeName}
                </h2>
                <p className="text-slate-900 dark:text-slate-100 text-xl sm:text-2xl font-bold leading-relaxed opacity-95">{recipe.description}</p>
            </div>
             
             <div className="flex items-center gap-4 self-end md:self-auto pdf-exclude">
                <button onClick={handleDownload} disabled={isDownloading} className="p-4 bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-2xl transition-all hover:bg-slate-200 dark:hover:bg-slate-600 shadow-lg active:scale-90" title="Download PDF">
                   {isDownloading ? <div className="w-7 h-7 border-2 border-slate-900 dark:border-white border-t-transparent rounded-full animate-spin"></div> : <DownloadIcon className="w-7 h-7" />}
                </button>
                {onDelete && (
                    <button onClick={() => onDelete(recipe.id)} className="p-4 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 rounded-2xl transition-all hover:bg-red-100 dark:hover:bg-red-900/50 shadow-lg active:scale-90" title="Delete Recipe">
                        <TrashIcon className="w-7 h-7" />
                    </button>
                )}
            </div>
        </div>
        
        <div className="flex flex-wrap gap-5 mb-12 text-sm">
          <div className="flex items-center gap-4 bg-slate-100 dark:bg-slate-900 px-6 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <ClockIcon className="w-6 h-6 text-cyan-700 dark:text-cyan-400" />
              <div className="flex flex-col">
                <span className="text-slate-500 font-black uppercase tracking-widest text-[10px] leading-none mb-1">{labels.prep}</span> 
                <span className="font-black text-slate-950 dark:text-white text-lg">{recipe.prepTime}</span>
              </div>
          </div>
          <div className="flex items-center gap-4 bg-slate-100 dark:bg-slate-900 px-6 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <ClockIcon className="w-6 h-6 text-teal-700 dark:text-teal-400" />
              <div className="flex flex-col">
                <span className="text-slate-500 font-black uppercase tracking-widest text-[10px] leading-none mb-1">{labels.cook}</span> 
                <span className="font-black text-slate-950 dark:text-white text-lg">{recipe.cookTime}</span>
              </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <section className="bg-slate-50 dark:bg-slate-900/40 p-8 sm:p-10 rounded-[2.5rem] border border-slate-200 dark:border-slate-700/50">
            <h3 className="flex items-center gap-4 text-2xl font-black mb-8 text-slate-950 dark:text-white pb-4 border-b-2 border-slate-200 dark:border-slate-700 uppercase tracking-tighter">
              <ListIcon className="w-8 h-8 text-cyan-700 dark:text-cyan-400" />
              {labels.ingredients}
            </h3>
            <ul className="space-y-5">
              {recipe.ingredients.map((ingredient, index) => (
                <li key={index} className="flex items-start gap-5 text-slate-950 dark:text-slate-100 font-bold text-lg leading-relaxed">
                    <span className="flex-shrink-0 w-3 h-3 rounded-full bg-cyan-600 dark:bg-cyan-400 mt-2 shadow-[0_0_12px_rgba(8,145,178,0.6)]"></span>
                    <span>{ingredient}</span>
                </li>
              ))}
            </ul>
          </section>
          
          <section className="flex flex-col">
            <div className="flex items-center justify-between mb-8 pb-4 border-b-2 border-slate-200 dark:border-slate-700">
                <h3 className="flex items-center gap-4 text-2xl font-black text-slate-950 dark:text-white uppercase tracking-tighter">
                    <BookOpenIcon className="w-8 h-8 text-teal-700 dark:text-teal-400" />
                    {labels.instructions}
                </h3>
                <button 
                    onClick={() => { setIsCookMode(!isCookMode); setIsFinished(false); }}
                    className={`flex items-center gap-3 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-xl active:scale-95 ${isCookMode ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950' : 'bg-teal-600 text-white hover:bg-teal-700'}`}
                >
                    {isCookMode ? <><XMarkIcon className="w-5 h-5" /> Exit</> : <><PlayIcon className="w-5 h-5" /> Execute Plan</>}
                </button>
            </div>

            {isCookMode ? (
                 <div className="bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-teal-500/30 overflow-hidden shadow-2xl animate-zoom-in relative min-h-[500px] flex flex-col">
                    <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800">
                        <div className="h-full bg-teal-500 transition-all duration-700 ease-out shadow-[0_0_20px_#14b8a6]" style={{ width: `${((currentStep + (isFinished ? 1 : 0)) / recipe.instructions.length) * 100}%` }}></div>
                    </div>
                    
                    <div className="flex-grow flex flex-col p-10 sm:p-14">
                        {isFinished ? (
                             <div className="flex-grow flex flex-col items-center justify-center animate-pop text-center">
                                <div className="w-28 h-28 bg-teal-100 dark:bg-teal-900/40 rounded-full flex items-center justify-center mb-10 animate-success-check">
                                    <CheckIcon className="w-16 h-16 text-teal-700 dark:text-teal-400" />
                                </div>
                                <h4 className="text-5xl font-black text-slate-950 dark:text-white mb-4 uppercase tracking-tighter">{labels.enjoy}</h4>
                                <p className="text-slate-800 dark:text-slate-200 font-bold text-xl uppercase tracking-widest opacity-60">Mission Successful</p>
                             </div>
                        ) : (
                            <>
                                <div className="flex justify-between items-center mb-12">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-black uppercase tracking-[0.3em] text-teal-600 dark:text-teal-400 mb-1">Sequence {currentStep + 1}</span>
                                        <span className="text-2xl font-black text-slate-400 dark:text-slate-600 uppercase">Interactive Guide</span>
                                    </div>
                                    <button onClick={toggleVoice} className={`p-5 rounded-2xl transition-all shadow-xl ${isVoiceEnabled ? 'bg-cyan-600 text-white shadow-cyan-500/30' : 'bg-slate-100 text-slate-400 dark:bg-slate-800'}`}>
                                        {isVoiceEnabled ? <SpeakerWaveIcon className="w-7 h-7" /> : <SpeakerXMarkIcon className="w-7 h-7" />}
                                    </button>
                                </div>
                                
                                <div key={currentStep} className={`flex-grow flex items-center justify-center p-6 transition-all ${animDirection === 'next' ? 'animate-slide-in-right' : 'animate-slide-in-left'}`}>
                                     <p className="text-3xl sm:text-4xl md:text-5xl text-slate-950 dark:text-white font-black leading-tight text-center max-w-2xl tracking-tight">
                                        <Typewriter text={recipe.instructions[currentStep]} />
                                     </p>
                                </div>
                                
                                <div className="flex justify-between items-center mt-auto pt-12 border-t border-slate-100 dark:border-slate-800/50">
                                    <button onClick={handlePrevStep} disabled={currentStep === 0} className={`flex items-center gap-3 px-8 py-5 rounded-2xl font-black uppercase tracking-widest text-sm transition-all ${currentStep === 0 ? 'opacity-0' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100'}`}>
                                        <ChevronLeftIcon className="w-7 h-7" /> Prev
                                    </button>
                                    <button onClick={handleNextStep} className="flex items-center gap-4 bg-slate-950 dark:bg-slate-100 text-white dark:text-slate-950 px-12 py-6 rounded-2xl font-black uppercase tracking-[0.2em] text-base shadow-2xl active:scale-95 transition-all">
                                        {currentStep === recipe.instructions.length - 1 ? 'Complete' : 'Advance'}
                                        {currentStep !== recipe.instructions.length - 1 && <ChevronRightIcon className="w-6 h-6" />}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                 </div>
            ) : (
                <ol className="space-y-8">
                  {recipe.instructions.map((instruction, index) => (
                    <li key={index} className={`flex gap-6 p-6 rounded-[2rem] border-2 border-transparent transition-all group/step ${completedSteps[index] ? 'opacity-20 grayscale scale-95' : 'hover:bg-slate-50 dark:hover:bg-slate-900/50 hover:border-slate-100 dark:hover:border-slate-800'}`}>
                        <span className="flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-2xl bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300 font-black text-xl shadow-md group-hover/step:scale-110 transition-transform">{index + 1}</span>
                        <p className="text-slate-950 dark:text-slate-100 text-xl font-bold leading-relaxed">{instruction}</p>
                    </li>
                  ))}
                </ol>
            )}
          </section>
        </div>

        {recipe.proTips && recipe.proTips.length > 0 && (
            <div className="mt-16 p-10 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 dark:from-white dark:via-slate-50 dark:to-white rounded-[3.5rem] text-white dark:text-slate-950 shadow-2xl border border-white/5 dark:border-slate-200 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-110 transition-transform duration-1000">
                    <SparklesIcon className="w-48 h-48" />
                </div>
                <h4 className="text-2xl font-black uppercase tracking-[0.25em] flex items-center gap-4 mb-10">
                    <LightBulbIcon className="w-9 h-9 text-yellow-400" />
                    {labels.protips}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    {recipe.proTips.map((tip, i) => (
                        <div key={i} className="flex gap-5 items-start bg-white/5 dark:bg-slate-900/5 p-6 rounded-3xl border border-white/10 dark:border-slate-950/10">
                            <span className="text-cyan-400 dark:text-cyan-700 font-black text-xl leading-none">0{i+1}</span>
                            <p className="text-lg font-bold leading-relaxed opacity-90">{tip}</p>
                        </div>
                    ))}
                </div>
            </div>
        )}

        <div className="mt-12 p-8 bg-slate-100 dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-10 shadow-inner">
            <div className="flex items-center gap-5">
                <div className="p-5 bg-white dark:bg-slate-800 rounded-3xl shadow-sm">
                    <ChartPieIcon className="w-10 h-10 text-slate-800 dark:text-slate-200" />
                </div>
                <div>
                    <h4 className="text-2xl font-black uppercase tracking-tighter leading-none mb-1">{labels.nutrition}</h4>
                    <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-[10px]">Per Serving Estimates</p>
                </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 sm:gap-14">
                <div className="text-center">
                    <span className="block text-3xl font-black text-slate-950 dark:text-white mb-1">{recipe.nutritionalInfo.calories}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Cals</span>
                </div>
                <div className="text-center">
                    <span className="block text-3xl font-black text-slate-950 dark:text-white mb-1">{recipe.nutritionalInfo.protein}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Pro</span>
                </div>
                <div className="text-center">
                    <span className="block text-3xl font-black text-slate-950 dark:text-white mb-1">{recipe.nutritionalInfo.carbs}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Carb</span>
                </div>
                <div className="text-center">
                    <span className="block text-3xl font-black text-slate-950 dark:text-white mb-1">{recipe.nutritionalInfo.fats}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Fat</span>
                </div>
            </div>
        </div>
      </div>
    </article>
  );
};

export const RecipeCard = memo(RecipeCardComponent);
