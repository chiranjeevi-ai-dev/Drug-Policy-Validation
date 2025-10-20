from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class HospitalPolicy(db.Model):
    __tablename__ = 'hospital_policy'
    
    id = db.Column(db.Integer, primary_key=True)
    drug_name = db.Column(db.String(255), nullable=False, unique=True)
    generic_name = db.Column(db.String(255), nullable=True)
    composition = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(100), nullable=True)
    approved = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'drug_name': self.drug_name,
            'generic_name': self.generic_name,
            'composition': self.composition,
            'category': self.category,
            'approved': self.approved,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


class DrugSubmission(db.Model):
    __tablename__ = 'drug_submissions'
    
    id = db.Column(db.Integer, primary_key=True)
    drug_name = db.Column(db.String(255), nullable=False)
    generic_name = db.Column(db.String(255), nullable=True)
    composition = db.Column(db.Text, nullable=False)
    manufacturer = db.Column(db.String(255), nullable=True)
    category = db.Column(db.String(100), nullable=True)
    description = db.Column(db.Text, nullable=True)
    file_path = db.Column(db.String(255), nullable=True)
    date_submitted = db.Column(db.DateTime, default=datetime.utcnow)
    result = db.Column(db.String(50), nullable=False)
    remarks = db.Column(db.Text, nullable=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'drug_name': self.drug_name,
            'generic_name': self.generic_name,
            'composition': self.composition,
            'manufacturer': self.manufacturer,
            'category': self.category,
            'description': self.description,
            'file_path': self.file_path,
            'date_submitted': self.date_submitted.isoformat() if self.date_submitted else None,
            'result': self.result,
            'remarks': self.remarks
        }

