import fs from 'node:fs/promises';
import path from 'node:path';
import ort from 'onnxruntime-node';
import sharp from 'sharp';

const MODEL_PATH =
  process.env.PLANT_DOCTOR_MODEL_PATH ||
  path.resolve(process.cwd(), 'Ai_models/best.onnx');

const labelMap = [
  {
    label: 'bacterial_leaf_blight',
    mmLabel: 'ဘက်တီးရီးယား အရွက်လောင်ရောဂါ',
    symptoms: 'Leaves show yellow to straw-colored streaks that start at tips or margins and spread downward.',
    mmSymptoms: 'အရွက်အစွန်း သို့မဟုတ် အရွက်ဘေးမှ အဝါရောင်လိုင်းများပေါ်လာပြီး အောက်ဘက်သို့ ပျံ့နှံ့လာသည်။',
    treatment: 'Use resistant varieties, avoid excess nitrogen, improve drainage, and remove infected plant debris.',
    mmTreatment: 'ခံနိုင်ရည်ရှိမျိုးကို အသုံးပြုပါ၊ နိုက်ထရိုဂျင် အလွန်အကျွံမထည့်ပါနှင့်၊ ရေထွက်ကောင်းအောင် ပြင်ဆင်ပြီး ရောဂါကူးစက်သောအပင်အပိုင်းများကို ဖယ်ရှားပါ။',
  },
  {
    label: 'brown_spot',
    mmLabel: 'အညိုကွက်ရောဂါ',
    symptoms: 'Small brown circular to oval lesions appear on leaves and can enlarge under stress conditions.',
    mmSymptoms: 'အရွက်ပေါ်တွင် အညိုရောင် စက်ဝိုင်း/ဧလစ်ပုံ အစက်များ ပေါ်လာပြီး စိုက်ပျိုးရေးဖိစီးမှုရှိသောအခါ ပိုကြီးလာနိုင်သည်။',
    treatment: 'Apply balanced fertilization (especially potassium), maintain proper spacing, and use approved fungicide if severe.',
    mmTreatment: 'အာဟာရညီမျှစွာထည့်သွင်းပါ (အထူးသဖြင့် ပိုတက်စီယမ်)၊ စိုက်ကြားအကွာအဝေးကို ထိန်းသိမ်းပြီး ပြင်းထန်ပါက ခွင့်ပြုထားသော မှိုသတ်ဆေး အသုံးပြုပါ။',
  },
  {
    label: 'healthy',
    mmLabel: 'ကျန်းမာ',
    symptoms: 'Leaf color and structure appear normal with no clear disease lesions.',
    mmSymptoms: 'အရွက်အရောင်နှင့်ဖွဲ့စည်းပုံသည် ပုံမှန်ဖြစ်ပြီး ရောဂါလက္ခဏာ သတ်မှတ်ရခက်သော အစက်အပြောက်မတွေ့ရပါ။',
    treatment: 'No treatment needed. Continue routine crop monitoring and good field hygiene.',
    mmTreatment: 'ကုသမှုမလိုအပ်ပါ။ ပုံမှန် စိုက်ခင်းစောင့်ကြည့်ခြင်းနှင့် သန့်ရှင်းရေးကို ဆက်လက်ပြုလုပ်ပါ။',
  },
  {
    label: 'leaf_blast',
    mmLabel: 'အရွက်ဘလပ်စ်ရောဂါ',
    symptoms: 'Diamond-shaped lesions with gray centers and brown margins appear on leaves.',
    mmSymptoms: 'အရွက်ပေါ်တွင် မီးခိုးရောင်အလယ်ပိုင်းနှင့် အညိုရောင်အစွန်းများပါသော စိန်ပုံစံ အနာအကွက်များ ပေါ်လာသည်။',
    treatment: 'Reduce dense canopy moisture, use resistant varieties, and apply blast-targeted fungicide when needed.',
    mmTreatment: 'အပင်တစ်စုအတွင်း စိုထိုင်းဆ များခြင်းကိုလျှော့ချပါ၊ ခံနိုင်ရည်ရှိမျိုးစိတ်ကို အသုံးပြုပြီး လိုအပ်သည့်အချိန်တွင် blast ရောဂါအတွက် သီးသန့်မှိုသတ်ဆေး ဖျန်းပါ။',
  },
  {
    label: 'leaf_scald',
    mmLabel: 'အရွက်လောင်ခြင်းရောဂါ',
    symptoms: 'Large water-soaked to dry scalded patches develop from leaf tips and edges.',
    mmSymptoms: 'အရွက်အစွန်းနှင့် အဖျားပိုင်းမှ စိုစွတ်သကဲ့သို့ဖြစ်ပြီး နောက်ပိုင်း လောင်ကွက်ကြီးများအဖြစ် ပြောင်းလဲလာသည်။',
    treatment: 'Improve airflow, avoid prolonged leaf wetness, and remove infected residues after harvest.',
    mmTreatment: 'လေဝင်လေထွက်ကောင်းအောင် ပြုလုပ်ပါ၊ အရွက်စိုစွတ်ချိန်ကြာခြင်းကို ရှောင်ပါ၊ ရိတ်သိမ်းပြီးနောက် ရောဂါကျန်အပိုင်းများကို ဖယ်ရှားပါ။',
  },
  {
    label: 'narrow_brown_spot',
    mmLabel: 'ရှည်လျား အညိုစက်ရောဂါ',
    symptoms: 'Narrow, elongated brown lesions appear between leaf veins.',
    mmSymptoms: 'အရွက်ကြောများကြားတွင် ရှည်လျားပြီး ကျဉ်းသော အညိုရောင်အနာအကွက်များ ပေါ်လာသည်။',
    treatment: 'Correct nutrient stress, maintain field sanitation, and apply suitable fungicide if spread increases.',
    mmTreatment: 'အာဟာရမညီမျှမှုကို ဖြေရှင်းပါ၊ စိုက်ခင်းသန့်ရှင်းရေးကို ထိန်းသိမ်းပြီး ပျံ့နှံ့မှုတိုးလာပါက သင့်လျော်သော မှိုသတ်ဆေး အသုံးပြုပါ။',
  },
  {
    label: 'neck_blast',
    mmLabel: 'နက်ဘလပ်စ်ရောဂါ',
    symptoms: 'Infection at panicle neck causes browning, weakening, and poor grain filling.',
    mmSymptoms: 'နှံခေါင်းပေါင်းစည်းရာနေရာတွင် ရောဂါကူးစက်ပါက အညိုရောင်ပြောင်းခြင်း၊ အားနည်းခြင်းနှင့် စေ့ဖြည့်မှုနည်းပါးခြင်း ဖြစ်စေသည်။',
    treatment: 'Monitor at heading stage, apply recommended fungicide promptly, and use tolerant varieties.',
    mmTreatment: 'နှံထွက်ချိန်တွင် အနီးကပ်စောင့်ကြည့်ပါ၊ အကြံပြုထားသော မှိုသတ်ဆေးကို အချိန်မီဖျန်းပြီး ခံနိုင်ရည်ရှိမျိုးကို အသုံးပြုပါ။',
  },
  {
    label: 'rice_hispa',
    mmLabel: 'ဆန်ဟစ်စပါ ပိုးကျ',
    symptoms: 'Scraping damage and white streaks are seen on leaves due to feeding by hispa adults/larvae.',
    mmSymptoms: 'hispa ပိုးကြီး/ပိုးငယ်များ စားသောက်မှုကြောင့် အရွက်ပေါ်တွင် ချွတ်ယွင်းမှုနှင့် အဖြူလိုင်းများ ပေါ်လာသည်။',
    treatment: 'Use light traps, conserve natural enemies, and apply approved insect control if infestation is high.',
    mmTreatment: 'မီးထောင်ချောက် အသုံးပြုပါ၊ သဘာဝရန်ပိုးစားကောင်များကို ထိန်းသိမ်းပါ၊ ပိုးကျရောက်မှုမြင့်မားပါက ခွင့်ပြုထားသော ပိုးသတ်နည်းလမ်း အသုံးပြုပါ။',
  },
  {
    label: 'sheath_blight',
    mmLabel: 'ရှီးသ်ဘလိုက်ရောဂါ',
    symptoms: 'Oval to irregular lesions develop on leaf sheaths near waterline and expand upward.',
    mmSymptoms: 'ရေမျဉ်းအနီးရှိ အရွက်ဖုံးပေါ်တွင် ဝိုင်းပုံ/မညီပုံ အနာအကွက်များ ဖြစ်ပေါ်ပြီး အပေါ်ဘက်သို့ ပျံ့နှံ့လာသည်။',
    treatment: 'Avoid dense planting and excess nitrogen, improve drainage, and apply recommended fungicide.',
    mmTreatment: 'သိပ်သည်းစိုက်ပျိုးခြင်းနှင့် နိုက်ထရိုဂျင်အလွန်အကျွံကို ရှောင်ပါ၊ ရေထွက်ကောင်းအောင် ပြုပြင်ပြီး အကြံပြုထားသော မှိုသတ်ဆေး ဖျန်းပါ။',
  },
  {
    label: 'tungro',
    mmLabel: 'တောင်ဂရိုရောဂါ',
    symptoms: 'Plants show stunting and yellow-orange leaf discoloration with reduced tillering.',
    mmSymptoms: 'အပင်အရပ်တိုလာပြီး အရွက်အဝါ-လိမ္မော်ရောင်ပြောင်းကာ အမွှာထွက်မှု လျော့နည်းလာသည်။',
    treatment: 'Control vector leafhoppers, rogue infected plants early, and plant resistant varieties.',
    mmTreatment: 'ဗိုင်းရပ်စ်သယ်ဆောင်ပိုးများကို ထိန်းချုပ်ပါ၊ ရောဂါကူးစက်အပင်များကို စောစီးစွာဖယ်ရှားပြီး ခံနိုင်ရည်ရှိမျိုးစိတ် စိုက်ပျိုးပါ။',
  },
];

let sessionPromise;

async function ensureModelExists() {
  await fs.access(MODEL_PATH);
}

async function getSession() {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      await ensureModelExists();
      return ort.InferenceSession.create(MODEL_PATH);
    })();
  }

  return sessionPromise;
}

function normalizePositiveInt(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

function inferInputShape(session, inputName) {
  const dims = session?.inputMetadata?.[inputName]?.dimensions || [];

  // Support both NCHW ([N,C,H,W]) and NHWC ([N,H,W,C]).
  const d1 = normalizePositiveInt(dims[1], 0);
  const d2 = normalizePositiveInt(dims[2], 0);
  const d3 = normalizePositiveInt(dims[3], 0);

  if (d3 === 3) {
    return { channels: 3, height: normalizePositiveInt(d1, 320), width: normalizePositiveInt(d2, 320), layout: 'NHWC' };
  }

  return { channels: normalizePositiveInt(d1, 3), height: normalizePositiveInt(d2, 320), width: normalizePositiveInt(d3, 320), layout: 'NCHW' };
}

function softmax(logits) {
  const max = Math.max(...logits);
  const exps = logits.map((v) => Math.exp(v - max));
  const sum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((v) => v / sum);
}

function argmax(values) {
  let idx = 0;
  for (let i = 1; i < values.length; i += 1) {
    if (values[i] > values[idx]) idx = i;
  }
  return idx;
}

async function preprocessImageToTensor(imageBuffer, modelShape) {
  const targetWidth = modelShape.width;
  const targetHeight = modelShape.height;

  // Camera uploads can come with different metadata and color profiles.
  // Keep preprocessing tolerant but enforce final tensor shape from model metadata.
  let output;
  try {
    output = await sharp(imageBuffer)
      .rotate()
      .resize(targetWidth, targetHeight, { fit: 'fill' })
      .toColorspace('srgb')
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
  } catch {
    output = await sharp(imageBuffer)
      .rotate()
      .resize(targetWidth, targetHeight, { fit: 'fill' })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
  }

  const { data, info } = output;

  const { width: outWidth, height: outHeight, channels: outChannels } = info;
  if (outWidth !== targetWidth || outHeight !== targetHeight || outChannels !== 3) {
    throw new Error(`Unexpected preprocessed image shape: ${outWidth}x${outHeight}x${outChannels}`);
  }

  if (modelShape.layout === 'NHWC') {
    const floatData = new Float32Array(1 * targetHeight * targetWidth * 3);
    for (let y = 0; y < targetHeight; y += 1) {
      for (let x = 0; x < targetWidth; x += 1) {
        const src = (y * targetWidth + x) * 3;
        const dst = src;
        floatData[dst] = data[src] / 255;
        floatData[dst + 1] = data[src + 1] / 255;
        floatData[dst + 2] = data[src + 2] / 255;
      }
    }
    return new ort.Tensor('float32', floatData, [1, targetHeight, targetWidth, 3]);
  }

  const floatData = new Float32Array(1 * 3 * targetHeight * targetWidth);
  const channelSize = targetWidth * targetHeight;

  for (let y = 0; y < targetHeight; y += 1) {
    for (let x = 0; x < targetWidth; x += 1) {
      const pixelIndex = (y * targetWidth + x) * 3;
      const r = data[pixelIndex] / 255;
      const g = data[pixelIndex + 1] / 255;
      const b = data[pixelIndex + 2] / 255;

      const idx = y * targetWidth + x;
      floatData[idx] = r;
      floatData[channelSize + idx] = g;
      floatData[channelSize * 2 + idx] = b;
    }
  }

  return new ort.Tensor('float32', floatData, [1, 3, targetHeight, targetWidth]);
}

export async function diagnosePlant(imageBuffer, language = 'mm') {
  if (!imageBuffer || !Buffer.isBuffer(imageBuffer)) {
    throw new Error('Image buffer is required for diagnosis.');
  }

  const session = await getSession();
  const inputName = session.inputNames[0];

  if (!inputName) {
    throw new Error('ONNX model input name was not found.');
  }

  const modelShape = inferInputShape(session, inputName);
  const inputTensor = await preprocessImageToTensor(imageBuffer, modelShape);

  const results = await session.run({ [inputName]: inputTensor });
  const outputName = session.outputNames[0];
  const outputTensor = outputName ? results[outputName] : Object.values(results)[0];

  if (!outputTensor?.data || !outputTensor.data.length) {
    throw new Error('Model output is empty.');
  }

  const logits = Array.from(outputTensor.data);
  const probs = softmax(logits);
  const topIdx = argmax(probs);
  const picked = labelMap[topIdx % labelMap.length];
  const isEnglish = String(language || '').toLowerCase().startsWith('en');

  return {
    disease: `${picked.mmLabel} - ${picked.label}`,
    confidence: Number((probs[topIdx] * 100).toFixed(2)),
    symptoms: isEnglish ? picked.symptoms : (picked.mmSymptoms || picked.symptoms),
    treatment: isEnglish ? picked.treatment : (picked.mmTreatment || picked.treatment),
  };
}
