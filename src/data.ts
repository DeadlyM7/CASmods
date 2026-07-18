import { ModItem, UserAccount } from "./types";

// Default mods to populate the site with high-fidelity RE4 content
export const INITIAL_MODS: ModItem[] = [
  {
    id: "re4-hd-project",
    title: "حزمة رزدنت ايفل 4 المشروع عالي الدقة (HD Project v1.1)",
    description: "أكبر مشروع تعديل لنسخة رزدنت ايفل 4 الكلاسيكية. يقوم باستبدال جميع الأسطح والرسومات بنسخ فائقة الدقة تم تصويرها وتعديلها يدوياً لتناسب جودة الجيل الجديد مع الحفاظ على الهوية الأصلية للعبة.",
    category: "graphics",
    reVersion: "classic",
    downloadUrl: "https://www.mediafire.com/file/example-re4-hd-project",
    thumbnailUrl: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    uploaderName: "المشرف العام",
    downloadsCount: 1450,
    createdAt: "2026-05-12",
    fileSize: "37.5 GB",
    version: "1.1",
    isFeatured: true
  },
  {
    id: "leon-re2-jacket",
    title: "سكن ليون الكلاسيكي (سترة شرطة الراكون RE2)",
    description: "سكن فائق الدقة لليون يرتدي فيه سترة شرطة مدينة الراكون الكلاسيكية (R.P.D) المأخوذة من رزدنت ايفل 2 ريميك. يتضمن حركات فيزيائية كاملة للسترة والشعر وتعبيرات الوجه.",
    category: "skins",
    reVersion: "remake",
    downloadUrl: "https://www.mediafire.com/file/example-leon-rpd-jacket",
    thumbnailUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    uploaderName: "ليون_كنيدي",
    downloadsCount: 890,
    createdAt: "2026-06-20",
    fileSize: "124 MB",
    version: "2.0"
  },
  {
    id: "classic-laser-sight",
    title: "مود الليزر الكلاسيكي الأحمر لجميع الأسلحة",
    description: "يعيد هذا المود مؤشر الليزر الأحمر الكلاسيكي لجميع المسدسات والبنادق في ريميك رزدنت ايفل 4، مما يسهل التصويب ويعطي طابع الأجزاء القديمة الرائع.",
    category: "weapons",
    reVersion: "remake",
    downloadUrl: "https://www.mediafire.com/file/example-classic-laser",
    thumbnailUrl: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    uploaderName: "المشرف العام",
    downloadsCount: 2310,
    createdAt: "2026-07-01",
    fileSize: "15 MB",
    version: "1.0.3",
    isFeatured: true
  },
  {
    id: "ada-classic-dress",
    title: "فستان إيدا وانغ الأحمر الكلاسيكي من نسخة 2005",
    description: "تعديل رائع يستبدل ملابس إيدا وانغ في ريميك RE4 بفستانها الأحمر الصيني الكلاسيكي الطويل المطرز بالذهب، مع دقة 4K وتأثيرات تمزق وفيزياء ممتازة.",
    category: "skins",
    reVersion: "remake",
    downloadUrl: "https://www.mediafire.com/file/example-ada-dress",
    thumbnailUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    uploaderName: "إيدا_المحترفة",
    downloadsCount: 1720,
    createdAt: "2026-07-10",
    fileSize: "85 MB",
    version: "1.2"
  },
  {
    id: "re4-unlocked-savegame",
    title: "تختيمة 100% كاملة مع فتح جميع الأسلحة والملابس السرية",
    description: "ملف حفظ (Save Game) جاهز لنسخة الريميك يحتوي على تختيمة الصعوبة الاحترافية برتبة S+، وفتح الرشاش اللانهائي (Chicago Sweeper) وقاذف الصواريخ اللانهائي ومجسمات المعرض كاملة.",
    category: "saves",
    reVersion: "remake",
    downloadUrl: "https://www.mediafire.com/file/example-re4-save",
    thumbnailUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    uploaderName: "صائد_الزومبي",
    downloadsCount: 3100,
    createdAt: "2026-07-15",
    fileSize: "2 MB",
    version: "Final"
  },
  {
    id: "original-soundtrack-mod",
    title: "تعديل الموسيقى والمؤثرات الصوتية الأصلية لنسخة 2005",
    description: "يقوم هذا المود باستبدال الموسيقى التصويرية، ومؤثرات قائمة الاختيارات، وصوت حفظ الآلة الكاتبة، وصوت فتح الحقيبة، لتصبح تماماً مثل نسخة 2005 الكلاسيكية.",
    category: "gameplay",
    reVersion: "both",
    downloadUrl: "https://www.mediafire.com/file/example-re4-ost",
    thumbnailUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    uploaderName: "ليون_كنيدي",
    downloadsCount: 1540,
    createdAt: "2026-07-17",
    fileSize: "450 MB",
    version: "1.0"
  }
];

// Initial users list. Admin is the main account. Uploaders can also log in and add mods.
export const INITIAL_USERS = [
  {
    username: "DeadlyM7",
    displayName: "المشرف العام",
    password: "Deadly0076$", // Real authentication simulated via localStorage passwords
    role: "admin",
    createdAt: "2026-01-01"
  },
  {
    username: "uploader1",
    displayName: "ليون_كنيدي",
    password: "user123",
    role: "uploader",
    createdAt: "2026-04-15"
  },
  {
    username: "uploader2",
    displayName: "إيدا_المحترفة",
    password: "user123",
    role: "uploader",
    createdAt: "2026-05-10"
  },
  {
    username: "uploader3",
    displayName: "صائد_الزومبي",
    password: "user123",
    role: "uploader",
    createdAt: "2026-07-01"
  }
];

// Helper to translate categories to Arabic titles
export const CATEGORY_LABELS: Record<string, string> = {
  all: "الكل",
  skins: "سكنات وملابس",
  weapons: "تعديل أسلحة",
  gameplay: "أسلوب لعب وموسيقى",
  graphics: "رسومات ومؤثرات بصرية",
  saves: "ملفات حفظ وتخزينات",
  other: "أخرى"
};

export const RE_VERSION_LABELS: Record<string, string> = {
  classic: "RE4 الكلاسيكية (2005)",
  remake: "RE4 الريميك (2023)",
  both: "النسختين معاً"
};
