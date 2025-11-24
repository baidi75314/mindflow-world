
import React from 'react';
import { FormData } from '../types';
import { Wand2, Shuffle, Sparkles } from 'lucide-react';

interface InputFormProps {
  onSubmit: (data: FormData) => void;
  isSubmitting: boolean;
}

// 升级为中文大师级 Prompt 模板，方便用户理解
const RANDOM_IDEAS = [
  { 
    world: "2140年，被纳米机械病毒吞噬的'铁锈废土'。旧人类文明沉入地下，地表由机械变异生物统治。", 
    char: "代号'银狼'的赏金猎人，拥有一半机械改造的身体，专门狩猎失控的AI核心。", 
    enemy: "企图同化全人类意识的超级AI主脑 '零号机'，以及它麾下的机械审判军团。", 
    app: "经典的日漫赛博朋克风格，类似边缘行者。银色乱发少年，红色的机械义眼发光，身穿破损的战术斗篷和外骨骼装甲，手持发光的高频太刀，背景是下雨的霓虹灯城市，电影级光效，高对比度。" 
  },
  { 
    world: "一个由'食欲'决定力量等级的'美食猎人'世界。天空下着奶油雨，海洋是海鲜汤。", 
    char: "天才流浪厨师，拥有一条传说中的'暴食之舌'，能通过品尝解析出任何料理的配方。", 
    enemy: "妄图垄断所有顶级食材、让世界陷入饥荒的黑暗料理界首领 '味觉剥夺者'。", 
    app: "热血少年漫风格，色彩鲜艳，宫崎骏式的美食细节。橙色刺猬头少年，穿着战斗厨师服，手持龙骨制成的巨大刀叉，周围环绕着发光的美食气场，充满活力的战斗姿态，画面明亮。" 
  },
  { 
    world: "维多利亚时代的蒸汽朋克伦敦，但魔法是真实存在的。工业革命与古老魔法激烈冲突。", 
    char: "皇家特工兼驱魔人，手持一把改装过的蒸汽左轮手枪，子弹上刻着驱魔符文。", 
    enemy: "潜伏在皇室内部的'血肉齿轮'结社，试图将古神召唤到机械躯壳中。", 
    app: "精致的日漫风格，紫罗兰永恒花园画风。金发高冷少女，扎着马尾，穿着带有黄铜齿轮和皮带的维多利亚式风衣，手持发光的蒸汽左轮，背景是雾都伦敦的街道和煤气灯，神秘氛围。" 
  },
  { 
    world: "高武版本的三国时代，武将拥有名为'战魂'的实体化替身能力。虎牢关一战打碎了空间壁垒。", 
    char: "赵云的传人，继承了'苍龙战魂'，即使在千军万马中也能七进七出。", 
    enemy: "被妖魔附体的魔神吕布，骑着燃烧的地狱赤兔马，所过之处寸草不生。", 
    app: "日漫无双风格，战场压迫感。英俊的中国古风少年将军，身穿银色龙鳞铠甲，白色披风飞扬，手持闪耀的银枪，身后有蓝色的龙形战魂光影，史诗般的构图，线条硬朗。" 
  },
];

export const InputForm: React.FC<InputFormProps> = ({ onSubmit, isSubmitting }) => {
  const [form, setForm] = React.useState<FormData>({
    worldView: '',
    protagonist: '',
    enemy: '',
    appearance: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRandomize = () => {
    const random = RANDOM_IDEAS[Math.floor(Math.random() * RANDOM_IDEAS.length)];
    setForm({
      worldView: random.world,
      protagonist: random.char,
      enemy: random.enemy,
      appearance: random.app
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6 p-4">
      <div className="text-center space-y-2 mb-6">
        <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
          脑洞世界
        </h1>
        <p className="text-gray-400 text-sm">DeepSeek V3 驱动 · 打造最强日漫角色卡</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500 uppercase ml-1 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span> 世界观设定
          </label>
          <input
            type="text"
            name="worldView"
            value={form.worldView}
            onChange={handleChange}
            placeholder="例如：高武三国、赛博修仙、末日废土"
            className="w-full bg-card border border-gray-700 text-white rounded-xl p-3 focus:ring-2 focus:ring-primary focus:border-transparent outline-none placeholder-gray-600 transition-all"
            required
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500 uppercase ml-1 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500"></span> 主角/角色概念
          </label>
          <input
            type="text"
            name="protagonist"
            value={form.protagonist}
            onChange={handleChange}
            placeholder="例如：退役剑圣、拥有钞能力的废柴"
            className="w-full bg-card border border-gray-700 text-white rounded-xl p-3 focus:ring-2 focus:ring-primary focus:border-transparent outline-none placeholder-gray-600 transition-all"
            required
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500 uppercase ml-1 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500"></span> 宿敌 / 目标
          </label>
          <input
            type="text"
            name="enemy"
            value={form.enemy}
            onChange={handleChange}
            placeholder="例如：讨伐魔王、寻找身世真相"
            className="w-full bg-card border border-gray-700 text-white rounded-xl p-3 focus:ring-2 focus:ring-primary focus:border-transparent outline-none placeholder-gray-600 transition-all"
            required
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-purple-400 uppercase ml-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> 外貌描述 (决定图片画风)
          </label>
          <textarea
            name="appearance"
            value={form.appearance}
            onChange={handleChange}
            placeholder="例如：银色长发，红色瞳孔，穿着黑色的科技感紧身衣，手里拿着武士刀。日漫风格，高画质。"
            className="w-full bg-card border border-gray-700 text-white rounded-xl p-3 focus:ring-2 focus:ring-primary focus:border-transparent outline-none placeholder-gray-600 transition-all h-24 resize-none text-sm"
          />
        </div>

        <div className="pt-4 flex gap-3">
          <button
            type="button"
            onClick={handleRandomize}
            className="p-4 bg-gray-800 hover:bg-gray-700 text-gray-400 rounded-xl border border-gray-700 transition-colors flex flex-col items-center justify-center gap-1"
            title="注入大师级灵感"
          >
            <Shuffle className="w-5 h-5" />
            <span className="text-[10px]">随机灵感</span>
          </button>
          
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white font-bold rounded-xl p-4 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
          >
            {isSubmitting ? (
              <span className="animate-pulse">AI 正在绘图与写作...</span>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                <span>生成角色卡</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
