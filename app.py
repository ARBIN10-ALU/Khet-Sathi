"""
KhetSathi — Flask Backend (POST /api/detect)
-------------------------------------------
Uses Kindwise Crop.health API when KINDWISE_API_KEY is set, with Pl@ntNet as an
optional backup plant-ID hint, and falls back cleanly to keyword matching
without crashing on missing helpers.
"""

import os
from flask import Flask, jsonify, request, send_from_directory
import requests

app = Flask(__name__, static_folder='.', static_url_path='')
app.config['MAX_CONTENT_LENGTH'] = 5 * 1024 * 1024  # 5 MB upload limit

ALLOWED_EXTENSIONS = {'jpg', 'jpeg', 'png', 'webp', 'gif'}
KINDWISE_API_KEY = os.environ.get('KINDWISE_API_KEY', '').strip()
KINDWISE_URL = os.environ.get(
    'KINDWISE_URL',
    'https://crop.kindwise.com/api/v1/identification',
)
PLANTNET_API_KEY = os.environ.get('PLANTNET_API_KEY', '').strip()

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


@app.route('/api/health')
def health():
    return jsonify({
        'ai': bool(KINDWISE_API_KEY),
        'provider': 'kindwise',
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
        kindwise_result = classify_with_kindwise(data, mime_type, description, crop)
        if kindwise_result:
            return jsonify(kindwise_result)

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
    app.run(host='127.0.0.1', port=port, debug=True)
