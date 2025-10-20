from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
from src.models.policy import db, DrugSubmission, HospitalPolicy
import os

submission_bp = Blueprint('submission', __name__)

UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'uploads')
ALLOWED_EXTENSIONS = {'pdf', 'jpg', 'jpeg', 'png'}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB

# Create upload folder if it doesn't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@submission_bp.route('/submit', methods=['POST'])
def submit_drug():
    """Submit a drug for policy validation"""
    try:
        # Get form data
        drug_name = request.form.get('drug_name', '').strip()
        generic_name = request.form.get('generic_name', '').strip()
        composition = request.form.get('composition', '').strip()
        manufacturer = request.form.get('manufacturer', '').strip()
        category = request.form.get('category', '').strip()
        description = request.form.get('description', '').strip()
        
        # Validate required fields
        if not drug_name or not composition:
            return jsonify({'error': 'Drug name and composition are required'}), 400
        
        # Handle file upload
        file_path = None
        if 'file' in request.files:
            file = request.files['file']
            if file and file.filename and allowed_file(file.filename):
                # Check file size
                file.seek(0, os.SEEK_END)
                file_size = file.tell()
                file.seek(0)
                
                if file_size > MAX_FILE_SIZE:
                    return jsonify({'error': 'File size exceeds 5MB limit'}), 400
                
                filename = secure_filename(file.filename)
                # Add timestamp to avoid conflicts
                from datetime import datetime
                timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
                filename = f"{timestamp}_{filename}"
                file_path = os.path.join(UPLOAD_FOLDER, filename)
                file.save(file_path)
        
        # Validate against hospital policy
        result, remarks = validate_drug(drug_name, generic_name, composition)
        
        # Create submission record
        submission = DrugSubmission(
            drug_name=drug_name,
            generic_name=generic_name if generic_name else None,
            composition=composition,
            manufacturer=manufacturer if manufacturer else None,
            category=category if category else None,
            description=description if description else None,
            file_path=file_path,
            result=result,
            remarks=remarks
        )
        
        db.session.add(submission)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'result': result,
            'remarks': remarks,
            'submission_id': submission.id
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

def validate_drug(drug_name, generic_name, composition):
    """Validate drug against hospital policy"""
    
    # Check for exact drug name match
    policy_entry = HospitalPolicy.query.filter(
        db.func.lower(HospitalPolicy.drug_name) == drug_name.lower()
    ).first()
    
    if policy_entry:
        if policy_entry.approved:
            return 'Yes', 'Drug matches hospital policy - Approved drug'
        else:
            return 'No', 'Drug is in policy but not approved'
    
    # Check for generic name match
    if generic_name:
        policy_entry = HospitalPolicy.query.filter(
            db.func.lower(HospitalPolicy.generic_name) == generic_name.lower()
        ).first()
        
        if policy_entry:
            if policy_entry.approved:
                return 'Yes', f'Drug matches hospital policy via generic name ({policy_entry.drug_name})'
            else:
                return 'No', 'Generic name is in policy but not approved'
    
    # Check for composition match (partial)
    composition_lower = composition.lower()
    policy_entries = HospitalPolicy.query.filter(HospitalPolicy.approved == True).all()
    
    for entry in policy_entries:
        if entry.composition and composition_lower in entry.composition.lower():
            return 'Partially Matches', f'Composition partially matches approved drug: {entry.drug_name}'
    
    return 'No', 'Drug does not match hospital policy - Not found in approved list'

@submission_bp.route('/submissions', methods=['GET'])
def get_submissions():
    """Get all drug submissions"""
    try:
        submissions = DrugSubmission.query.order_by(DrugSubmission.date_submitted.desc()).all()
        return jsonify({
            'success': True,
            'submissions': [s.to_dict() for s in submissions]
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@submission_bp.route('/submissions/<int:submission_id>', methods=['GET'])
def get_submission(submission_id):
    """Get a specific submission"""
    try:
        submission = DrugSubmission.query.get(submission_id)
        if not submission:
            return jsonify({'error': 'Submission not found'}), 404
        
        return jsonify({
            'success': True,
            'submission': submission.to_dict()
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

