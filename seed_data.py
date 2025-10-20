import os
import sys
sys.path.insert(0, os.path.dirname(__file__))

from src.main import app, db
from src.models.policy import HospitalPolicy

def seed_database():
    """Seed the database with sample hospital policy data"""
    with app.app_context():
        # Clear existing data
        HospitalPolicy.query.delete()
        
        # Sample approved drugs
        sample_drugs = [
            {
                'drug_name': 'Paracetamol',
                'generic_name': 'Acetaminophen',
                'composition': 'C8H9NO2',
                'category': 'Analgesic',
                'approved': True
            },
            {
                'drug_name': 'Ibuprofen',
                'generic_name': 'Isobutylphenyl propionic acid',
                'composition': 'C13H18O2',
                'category': 'Anti-inflammatory',
                'approved': True
            },
            {
                'drug_name': 'Amoxicillin',
                'generic_name': 'Amoxicillin',
                'composition': 'C16H19N3O5S',
                'category': 'Antibiotic',
                'approved': True
            },
            {
                'drug_name': 'Metformin',
                'generic_name': 'Metformin',
                'composition': 'C4H11N5',
                'category': 'Antidiabetic',
                'approved': True
            },
            {
                'drug_name': 'Lisinopril',
                'generic_name': 'Lisinopril',
                'composition': 'C21H31N3O5',
                'category': 'Antihypertensive',
                'approved': True
            },
            {
                'drug_name': 'Atorvastatin',
                'generic_name': 'Atorvastatin',
                'composition': 'C33H35FN2O5',
                'category': 'Statin',
                'approved': True
            },
            {
                'drug_name': 'Omeprazole',
                'generic_name': 'Omeprazole',
                'composition': 'C17H19N3O3S',
                'category': 'Proton Pump Inhibitor',
                'approved': True
            },
            {
                'drug_name': 'Aspirin',
                'generic_name': 'Acetylsalicylic acid',
                'composition': 'C9H8O4',
                'category': 'Analgesic',
                'approved': True
            },
            {
                'drug_name': 'Ciprofloxacin',
                'generic_name': 'Ciprofloxacin',
                'composition': 'C17H18FN3O3',
                'category': 'Antibiotic',
                'approved': True
            },
            {
                'drug_name': 'Codeine',
                'generic_name': 'Codeine',
                'composition': 'C18H21NO3',
                'category': 'Opioid',
                'approved': False  # Example of banned drug
            }
        ]
        
        for drug_data in sample_drugs:
            drug = HospitalPolicy(**drug_data)
            db.session.add(drug)
        
        db.session.commit()
        print(f"Successfully seeded {len(sample_drugs)} drugs into the database!")

if __name__ == '__main__':
    seed_database()

