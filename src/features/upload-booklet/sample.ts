import { UploadedBoqItem } from "./types";

const raw: Array<[number,string,string,string,number,string,string]> = [
  [1,"مواد","Wet and dry vacuum cleaner, 70L, 2 motors, 220V","عدد",5,"",""],
  [2,"مواد","Tool-less blanking panel, 1 rack unit, 19 inch","عدد",200,"",""],
  [3,"معدات","Modular UPS 400kVA, efficiency above 97%, lithium iron phosphate battery","عدد",4,"2368","مزود الطاقة غير المنقطع"],
  [4,"معدات","Precision air conditioning unit, chilled water coil, 120kW","عدد",8,"2070","وحدات التبريد المائي"],
  [5,"معدات","Final distribution board 630A, including enclosure and circuit breakers","عدد",12,"2096","لوحة التوزيع"],
  [6,"معدات","Supply, installation, testing and commissioning of LV busduct system 3200A","متر",600,"2082","تركيبات الموصل المغلقة للجهد المنخفض"],
  [7,"مواد","Fiber OS2 singlemode cable, 48 core, LSZH, indoor/outdoor","متر",12000,"2114","الكيابل والموصلات المعدنية والمصنوعة من الألياف الضوئية"],
  [8,"مواد","Fiber OM4 LC to LC duplex patch cord, LSZH, 3 m","عدد",600,"2114","الكيابل والموصلات المعدنية والمصنوعة من الألياف الضوئية"],
  [9,"مواد","Fiber OM4 LC to LC duplex patch cord, LSZH, 5 m","عدد",400,"2114","الكيابل والموصلات المعدنية والمصنوعة من الألياف الضوئية"],
  [10,"مواد","Dual locking power cord, IEC C20 to IEC C19, 1.8 m","عدد",800,"2094","كابلات الطاقة الكهربائية منخفضة الجهد"],
  [11,"مواد","Rack PDU, metered, 32A, 230V, 36 x C13 and 6 x C19","عدد",120,"",""],
  [12,"مواد","Outdoor PTZ camera with all accessories","عدد",16,"2817","كاميرات مراقبة"],
  [13,"مواد","Outdoor camera pole, 6 m, with foundation kit","عدد",16,"2130","أعمدة أنظمة الكاميرات"],
  [14,"مواد","Network video recorder, 64 channels, with all accessories","عدد",2,"2818","مسجلات فيديو رقمية"],
  [15,"مواد","NetBotz Rack Monitor 750 with temperature and humidity sensors","عدد",20,"",""],
  [16,"مواد","Fluke Versiv DSX-8000 cable certification analyzer","عدد",2,"",""],
  [17,"معدات","IT cabinet 42U, 600 x 1200 mm, with side panels and cable management","عدد",120,"",""],
  [18,"مواد","Addressable photoelectric smoke detector","عدد",60,"2280","كاشفات الدخان"],
  [19,"تدريب","Certified data centre design professional course for 4 engineers, 5 days","بند",1,"",""],
  [20,"خدمات","Data centre tier certification (design and constructed facility)","بند",1,"",""],
  [21,"أعمال","Demolition of existing structures and site preparation","بند",1,"",""],
  [22,"مواد","Outdoor PTZ camera with all accessories","عدد",4,"2817","كاميرات مراقبة"],
];

export const sampleItems: UploadedBoqItem[] = raw.map(([no, category, description, unit, qty, code, officialName]) => ({ no, category, description, unit, qty, code, officialName, listed: Boolean(code), selected: true }));
