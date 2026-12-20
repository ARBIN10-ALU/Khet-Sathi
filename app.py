# THis file is made with AI

import base64
import json
import os
from flask import Flask, jsonify, request, send_from_directory
import requests

try:
    from google import genai
except ImportError:
    genai = None

app = Flask(__name__, static_folder='.', static_url_path='')
app.config['MAX_CONTENT_LENGTH'] = 5 * 1024 * 1024  # 5 MB upload limit

ALLOWED_EXTENSIONS = {'jpg', 'jpeg', 'png', 'webp', 'gif'}

# Paste your Gemini API key below, or set the GEMINI_API_KEY environment variable.
GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', 'YOUR_GEMINI_API_KEY_HERE').strip()
GEMINI_MODEL = os.environ.get('GEMINI_MODEL', 'gemini-4-hydrogen').strip()

KINDWISE_API_KEY = os.environ.get('KINDWISE_API_KEY', '').strip()
KINDWISE_URL = os.environ.get(
    'KINDWISE_URL',
    'https://crop.kindwise.com/api/v1/identification',
)
PLANTNET_API_KEY = os.environ.get('PLANTNET_API_KEY', '').strip()

GEMINI_DIAGNOSIS_SCHEMA = {
    'type': 'object',
    'properties': {
        'healthy': {
            'type': 'boolean',
            'description': 'True if the leaf/plant appears healthy with no disease.',
        },
        'disease_name': {
            'type': 'string',
            'description': 'Name of the detected plant disease, or "Healthy Plant" if healthy.',
        },
        'crop': {
            'type': 'string',
            'description': 'Identified crop or plant name.',
        },
        'severity': {
            'type': 'string',
            'enum': ['None', 'Low', 'Medium', 'High'],
            'description': 'Estimated disease severity.',
        },
        'confidence': {
            'type': 'integer',
            'description': 'Confidence percentage from 1 to 99.',
        },
        'note': {
            'type': 'string',
            'description': 'Short 1-sentence summary of what is visible in the photo.',
        },
        'causes': {
            'type': 'array',
            'items': {'type': 'string'},
            'description': '1 to 3 concise causes.',
        },
        'symptoms': {
            'type': 'array',
            'items': {'type': 'string'},
            'description': '1 to 3 concise visible symptoms.',
        },
        'organicTreatment': {
            'type': 'array',
            'items': {'type': 'string'},
            'description': '1 to 3 practical organic treatment steps.',
        },
        'chemicalTreatment': {
            'type': 'array',
            'items': {'type': 'string'},
            'description': '1 to 3 practical chemical treatment options with label caution.',
        },
        'prevention': {
            'type': 'array',
            'items': {'type': 'string'},
            'description': '1 to 3 concise prevention tips.',
        },
    },
    'required': [
        'healthy',
        'disease_name',
        'crop',
        'severity',
        'confidence',
        'note',
        'causes',
        'symptoms',
        'organicTreatment',
        'chemicalTreatment',
        'prevention',
    ],
}

DISEASE_CATALOG = {
    'tomato-late-blight': {
        'name': 'Tomato Late Blight',
        'crop': 'Tomato',
        'severity': 'High',
        'causes': [
            'Caused by the fungus-like organism Phytophthora infestans.',
            'Spreads rapidly in cool, wet, or humid weather.',
        ],
        'symptoms': [
            'Dark brown or gray-green water-soaked patches on leaves.',
            'White fuzzy growth under leaves in humid mornings.',
        ],
        'organicTreatment': [
            'Remove and destroy infected leaves immediately.',
            'Spray copper-based organic fungicide or neem oil.',
        ],
        'chemicalTreatment': [
            'Apply Mancozeb 75% WP or Metalaxyl + Mancozeb per label.',
        ],
        'prevention': [
            'Water at the soil base, space plants for airflow, and rotate crops.',
        ],
    },
    'potato-early-blight': {
        'name': 'Potato Early Blight',
        'crop': 'Potato',
        'severity': 'Medium',
        'causes': [
            'Caused by the fungus Alternaria solani.',
            'Survives in crop debris and spreads with warm days and heavy dew.',
        ],
        'symptoms': [
            'Brown spots with concentric rings on older lower leaves.',
            'Yellow halos around lesions.',
        ],
        'organicTreatment': [
            'Prune lower infected leaves and apply Trichoderma or neem oil.',
        ],
        'chemicalTreatment': [
            'Spray Chlorothalonil or Mancozeb 75% WP per label.',
        ],
        'prevention': [
            'Use certified seed tubers, mulch soil, and clear vines after harvest.',
        ],
    },
    'rice-blast': {
        'name': 'Rice Blast',
        'crop': 'Rice',
        'severity': 'High',
        'causes': [
            'Caused by the fungus Magnaporthe oryzae.',
            'Favored by excess nitrogen fertilizer and humid, cloudy weather.',
        ],
        'symptoms': [
            'Diamond- or spindle-shaped spots with gray centers and brown borders.',
            'Neck rot causing unfilled panicles.',
        ],
        'organicTreatment': [
            'Apply Pseudomonas fluorescens and pause heavy urea top-dressing.',
        ],
        'chemicalTreatment': [
            'Spray Tricyclazole 75% WP at early lesion appearance per label.',
        ],
        'prevention': [
            'Use blast-tolerant varieties and split nitrogen applications.',
        ],
    },
    'wheat-rust': {
        'name': 'Wheat Rust',
        'crop': 'Wheat',
        'severity': 'High',
        'causes': [
            'Caused by Puccinia rust fungi carried by wind.',
            'Favored by cool, damp conditions.',
        ],
        'symptoms': [
            'Orange, reddish-brown, or yellow powdery pustules on leaves.',
        ],
        'organicTreatment': [
            'Remove volunteer wheat weeds and apply wettable sulfur on mild cases.',
        ],
        'chemicalTreatment': [
            'Spray Propiconazole 25% EC or Tebuconazole per label.',
        ],
        'prevention': [
            'Sow rust-resistant varieties and scout weekly in damp weather.',
        ],
    },
    'maize-leaf-blight': {
        'name': 'Maize Leaf Blight',
        'crop': 'Maize',
        'severity': 'Medium',
        'causes': [
            'Caused by Exserohilum turcicum surviving on old stalks.',
        ],
        'symptoms': [
            'Long cigar-shaped gray-green or tan lesions along leaves.',
        ],
        'organicTreatment': [
            'Remove infected stalks after harvest and apply neem or Trichoderma.',
        ],
        'chemicalTreatment': [
            'Apply Mancozeb or Azoxystrobin per label directions.',
        ],
        'prevention': [
            'Rotate maize with legumes and avoid overcrowding.',
        ],
    },
    'powdery-mildew': {
        'name': 'Powdery Mildew',
        'crop': 'Cucumber / Squash / Pea',
        'severity': 'Low',
        'causes': [
            'Caused by powdery mildew fungi on dry leaf surfaces in crowded shade.',
        ],
        'symptoms': [
            'White flour-like spots on upper leaves, stems, and curling foliage.',
        ],
        'organicTreatment': [
            'Spray diluted milk (1:9), wettable sulfur, or neem oil.',
        ],
        'chemicalTreatment': [
            'Use Sulfur 80% WDG or Hexaconazole per label.',
        ],
        'prevention': [
            'Trellis vines for airflow and avoid excess nitrogen.',
        ],
    },
    'chilli-leaf-curl': {
        'name': 'Chilli Leaf Curl',
        'crop': 'Chilli / Pepper',
        'severity': 'High',
        'causes': [
            'Viral disease transmitted by whiteflies, thrips, and mites.',
        ],
        'symptoms': [
            'Curled, wrinkled, brittle leaves and stunted shoots.',
        ],
        'organicTreatment': [
            'Use yellow sticky traps, neem oil sprays, and rogue severely infected plants.',
        ],
        'chemicalTreatment': [
            'Target insect vectors with Imidacloprid 17.8% SL per label.',
        ],
        'prevention': [
            'Raise seedlings under insect-proof netting and clear weed hosts.',
        ],
    },
    'citrus-canker': {
        'name': 'Citrus Canker',
        'crop': 'Citrus / Orange / Lemon',
        'severity': 'Medium',
        'causes': [
            'Caused by the bacterium Xanthomonas citri entering through wounds.',
        ],
        'symptoms': [
            'Raised corky brown lesions with yellow halos on leaves and fruit.',
        ],
        'organicTreatment': [
            'Prune in dry weather, disinfect shears, and protect with copper sprays.',
        ],
        'chemicalTreatment': [
            'Spray Copper Oxychloride 50% WP before monsoon rains.',
        ],
        'prevention': [
            'Use disease-free nursery stock, windbreaks, and dry pruning.',
        ],
    },
}

DISEASE_KEYWORDS = {
    'tomato-late-blight': ['tomato', 'late blight', 'water soaked', 'phytophthora', 'white mold'],
    'potato-early-blight': ['potato', 'early blight', 'alternaria', 'concentric', 'target'],
    'rice-blast': ['rice', 'paddy', 'dhan', 'blast', 'neck rot', 'magnaporthe'],
    'wheat-rust': ['wheat', 'gahu', 'rust', 'pustule', 'puccinia'],
    'maize-leaf-blight': ['maize', 'corn', 'makai', 'cigar', 'exserohilum'],
    'powdery-mildew': ['powdery', 'mildew', 'white powder', 'cucumber', 'squash', 'pea'],
    'chilli-leaf-curl': ['chilli', 'chili', 'pepper', 'curl', 'whitefly'],
    'citrus-canker': ['citrus', 'canker', 'lemon', 'orange', 'xanthomonas'],
}


def is_allowed_file(filename: str) -> bool:
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def match_catalog_key(label: str, crop_hint: str = '') -> str | None:
    hay = f'{label} {crop_hint}'.lower()
    for key, entry in DISEASE_CATALOG.items():
        if entry['name'].lower() in hay or key.replace('-', ' ') in hay:
            return key
    best_key, best_score = None, 0
    for key, keywords in DISEASE_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in hay)
        if score > best_score:
            best_key, best_score = key, score
    return best_key if best_score > 0 else None


def identify_plantnet_hint(image_bytes: bytes, mime_type: str) -> str:
    if not PLANTNET_API_KEY:
        return ''
    try:
        resp = requests.post(
            'https://my-api.plantnet.org/v2/identify/all',
            params={'api-key': PLANTNET_API_KEY},
            files=[('images', ('leaf.jpg', image_bytes, mime_type))],
            data={'organs': ['leaf']},
            timeout=15,
        )
        if not resp.ok:
            return ''
        results = resp.json().get('results') or []
        if not results:
            return ''
        species = results[0].get('species') or {}
        common = (species.get('commonNames') or [''])[0]
        scientific = species.get('scientificNameWithoutAuthor') or ''
        return common or scientific
    except Exception as err:
        app.logger.warning('Pl@ntNet hint failed: %s', err)
        return ''


def classify_with_kindwise(image_bytes: bytes, mime_type: str, description: str, crop: str):
    if not KINDWISE_API_KEY:
        return None
    try:
        resp = requests.post(
            KINDWISE_URL,
            headers={'Api-Key': KINDWISE_API_KEY},
            files={'images': ('leaf.jpg', image_bytes, mime_type)},
            data={'similar_images': 'true'},
            timeout=25,
        )
        resp.raise_for_status()
        payload = resp.json()
        result = payload.get('result') or {}

        is_healthy = (result.get('is_healthy') or {}).get('binary')
        suggestions = ((result.get('disease') or {}).get('suggestions')) or []
        plant_hint = identify_plantnet_hint(image_bytes, mime_type)

        if is_healthy is True and (not suggestions or float(suggestions[0].get('probability', 0)) < 0.45):
            return {
                'healthy': True,
                'confidence': 80,
                'source': 'Kindwise Crop.health',
                'note': 'Leaf appears healthy with no strong disease match.',
            }

        if not suggestions:
            return None

        top = suggestions[0]
        raw_name = (top.get('name') or 'Unknown crop disease').strip()
        prob = round(float(top.get('probability', 0.5)) * 100)
        confidence = max(1, min(99, prob))

        note_parts = [f'Detector match: {raw_name}']
        if crop:
            note_parts.append(f'crop hint: {crop}')
        if plant_hint:
            note_parts.append(f'species hint: {plant_hint}')
        if description:
            note_parts.append(f'notes: {description}')
        note = ' · '.join(note_parts)

        matched_key = match_catalog_key(raw_name, crop or plant_hint)
        if matched_key:
            return {
                'diseaseId': matched_key,
                'confidence': confidence,
                'source': 'Kindwise Crop.health',
                'note': note,
            }

        return {
            'confidence': confidence,
            'source': 'Kindwise Crop.health',
            'note': note,
            'custom': {
                'name': raw_name,
                'crop': (crop or plant_hint or 'Crop').title(),
                'severity': 'High' if confidence >= 80 else 'Medium',
                'causes': [
                    f'Visual match for {raw_name}. Confirm exact pathogen with a local agriculture officer.',
                ],
                'symptoms': [
                    'Discoloration, spots, lesions, or tissue damage matching the uploaded photo.',
                ],
                'organicTreatment': [
                    'Isolate affected plants, prune heavily infected leaves, and apply neem oil or copper spray if appropriate.',
                ],
                'chemicalTreatment': [
                    'Use a crop-registered fungicide or pesticide only after verifying label instructions.',
                ],
                'prevention': [
                    'Improve airflow, sanitize tools, avoid overhead watering, and rotate crops.',
                ],
            },
        }
    except Exception as err:
        app.logger.warning('Kindwise request failed: %s', err)
        return None


def has_gemini_key() -> bool:
    return bool(GEMINI_API_KEY) and GEMINI_API_KEY != 'YOUR_GEMINI_API_KEY_HERE'


def classify_with_gemini(image_bytes: bytes, mime_type: str, description: str, crop: str):
    if not has_gemini_key():
        return None, None
    if genai is None:
        return None, 'The google-genai Python package is not installed on the server.'

    prompt_parts = [
        'Analyze this plant photo for any disease, pest damage, or nutrient deficiency.'
    ]
    if crop:
        prompt_parts.append(f'Farmer selected crop hint: {crop}.')
    if description:
        prompt_parts.append(f'Farmer symptom notes: {description}.')
    prompt_parts.append('Return the diagnosis in the requested JSON format.')
    prompt = ' '.join(prompt_parts)

    try:
        client = genai.Client(api_key=GEMINI_API_KEY)
        interaction = client.interactions.create(
            model=GEMINI_MODEL,
            system_instruction=(
                'You are KhetSathi, an expert agricultural plant pathologist. '
                'Inspect the plant photo carefully and identify any visible disease. '
                'If the leaf looks healthy with no clear disease, set healthy=true and severity="None". '
                'Provide concise, practical, farmer-friendly causes, symptoms, organic treatments, '
                'chemical treatments, and prevention tips.'
            ),
            input=[
                {'type': 'text', 'text': prompt},
                {
                    'type': 'image',
                    'data': base64.b64encode(image_bytes).decode('utf-8'),
                    'mime_type': mime_type,
                },
            ],
            response_format={
                'type': 'text',
                'mime_type': 'application/json',
                'schema': GEMINI_DIAGNOSIS_SCHEMA,
            },
            store=False,
        )
        raw_text = (interaction.output_text or '').strip()
        if not raw_text:
            return None, 'Gemini returned an empty response.'

        parsed = json.loads(raw_text)
        confidence = max(1, min(99, int(round(float(parsed.get('confidence', 80))))))
        source_label = f'Gemini ({GEMINI_MODEL})'
        note = str(parsed.get('note') or '').strip()

        if parsed.get('healthy'):
            return {
                'healthy': True,
                'confidence': confidence,
                'source': source_label,
                'note': note or 'Leaf appears healthy with no clear disease detected.',
            }, None

        disease_name = str(parsed.get('disease_name') or 'Unknown crop disease').strip()
        crop_name = str(parsed.get('crop') or crop or 'Crop').strip().title()
        severity = parsed.get('severity')
        if severity not in ('Low', 'Medium', 'High'):
            severity = 'High' if confidence >= 80 else 'Medium'

        matched_key = match_catalog_key(disease_name, crop_name)

        return {
            'confidence': confidence,
            'source': source_label,
            'note': note or f'Gemini visual diagnosis: {disease_name}',
            'custom': {
                'id': matched_key or '',
                'name': disease_name,
                'crop': crop_name,
                'severity': severity,
                'causes': parsed.get('causes') or ['Visual symptoms consistent with this condition.'],
                'symptoms': parsed.get('symptoms') or ['Visible leaf discoloration or lesions in the photo.'],
                'organicTreatment': parsed.get('organicTreatment') or ['Remove severely affected leaves and apply neem oil or copper spray if appropriate.'],
                'chemicalTreatment': parsed.get('chemicalTreatment') or ['Consult a local agriculture officer for a crop-registered treatment.'],
                'prevention': parsed.get('prevention') or ['Improve airflow, water at the soil base, and rotate crops.'],
            },
        }, None
    except Exception as err:
        app.logger.warning('Gemini request failed: %s', err)
        return None, str(err)


@app.route('/api/health')
def health():
    gemini_ready = has_gemini_key() and genai is not None
    return jsonify({
        'ai': gemini_ready or bool(KINDWISE_API_KEY),
        'gemini': gemini_ready,
        'gemini_model': GEMINI_MODEL,
        'provider': 'gemini' if gemini_ready else ('kindwise' if KINDWISE_API_KEY else 'fallback'),
        'plantnet_backup': bool(PLANTNET_API_KEY),
    })


@app.route('/')
def serve_home():
    return send_from_directory('.', 'index.html')


@app.route('/api/detect', methods=['POST'])
def detect_disease():
    image = request.files.get('image')
    description = (request.form.get('description') or '').strip()
    crop = (request.form.get('crop') or '').strip().lower()

    if not image and not description and not crop:
        return jsonify({'error': 'Provide a leaf image, crop, or symptom description.'}), 400

    filename = ''
    if image and image.filename:
        if not is_allowed_file(image.filename):
            return jsonify({'error': 'Unsupported file type. Use JPG, PNG, WebP, or GIF.'}), 400
        filename = image.filename.lower()

    if image:
        data = image.read()
        if not data:
            return jsonify({'error': 'Uploaded image is empty.'}), 400
        mime_type = (
            image.mimetype
            if image.mimetype in ('image/jpeg', 'image/png', 'image/webp', 'image/gif')
            else 'image/jpeg'
        )
        if has_gemini_key():
            gemini_result, gemini_err = classify_with_gemini(data, mime_type, description, crop)
            if gemini_result:
                return jsonify(gemini_result)
            if gemini_err:
                return jsonify({'error': f'Gemini diagnosis failed: {gemini_err}'}), 502

        kindwise_result = classify_with_kindwise(data, mime_type, description, crop)
        if kindwise_result:
            return jsonify(kindwise_result)

        return jsonify({
            'error': (
                'Gemini API key not set. Paste your key in app.py '
                '(replace YOUR_GEMINI_API_KEY_HERE) or set the GEMINI_API_KEY environment variable.'
            ),
        }), 422

    combined = f'{description.lower()} {crop} {filename}'
    best_id = None
    best_score = 0

    for disease_id, keywords in DISEASE_KEYWORDS.items():
        score = sum(2 for kw in keywords if kw in combined)
        if score > best_score:
            best_score = score
            best_id = disease_id

    if best_id is None:
        return jsonify({
            'error': 'Set KINDWISE_API_KEY on the server to diagnose photos without text clues.',
        }), 422

    return jsonify({
        'diseaseId': best_id,
        'confidence': min(85, 50 + best_score * 4),
        'source': 'Keyword fallback (no KINDWISE_API_KEY)',
        'note': 'Matched from text/crop clues only; set KINDWISE_API_KEY for photo detection.',
    })


@app.errorhandler(413)
def file_too_large(_err):
    return jsonify({'error': 'Image exceeds the 5 MB size limit.'}), 413


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)
