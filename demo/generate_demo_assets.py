import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def generate_pdf1(filename):
    doc = SimpleDocTemplate(filename, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    styles = getSampleStyleSheet()
    story = []

    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
        textColor=colors.HexColor('#1A56DB'),
        alignment=1
    )
    story.append(Paragraph("CUSTOMER COMPLAINT REPORT", title_style))
    story.append(Paragraph("PharmaCorp Manufacturing Pvt. Ltd. — Quality Assurance Division", ParagraphStyle('Sub', parent=styles['Normal'], alignment=1, textColor=colors.HexColor('#4B5563'))))
    story.append(Spacer(1, 15))

    meta_data = [
        ["To:", "Quality Assurance Dept.", "Date:", "15-July-2026"],
        ["From:", "Sunrise Pharmaceuticals Ltd.", "Contact:", "Mr. Rajesh Sharma (QA Manager)"],
        ["Ref No:", "SUN-CMP-2026-0714", "Email:", "qa@sunrisepharma.com"]
    ]
    t_meta = Table(meta_data, colWidths=[60, 200, 60, 200])
    t_meta.setStyle(TableStyle([
        ('FONTNAME', (0,0), (-1,-1), 'Helvetica'),
        ('FONTSIZE', (0,0), (-1,-1), 10),
        ('TEXTCOLOR', (0,0), (0,-1), colors.HexColor('#111827')),
        ('FONTNAME', (0,0), (0,-1), 'Helvetica-Bold'),
        ('FONTNAME', (2,0), (2,-1), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_meta)
    story.append(Spacer(1, 15))

    story.append(Paragraph("<b>1. PRODUCT IDENTIFICATION</b>", styles['Heading3']))
    prod_data = [
        ["Product Name:", "Metformin Hydrochloride API"],
        ["Strength / Grade:", "IP/BP Grade"],
        ["Batch / Lot No:", "MFH260712A"],
        ["Mfg Date:", "2026-07-12"],
        ["Expiry Date:", "2028-07-11"],
        ["Quantity Received:", "200 kg (4 HDPE drums x 50 kg)"]
    ]
    t_prod = Table(prod_data, colWidths=[140, 380])
    t_prod.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F7F8FA')),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E6EA')),
        ('FONTNAME', (0,0), (0,-1), 'Helvetica-Bold'),
        ('PADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_prod)
    story.append(Spacer(1, 15))

    story.append(Paragraph("<b>2. COMPLAINT DETAILS & DEFECT DESCRIPTION</b>", styles['Heading3']))
    desc_text = """On receipt of batch MFH260712A, during incoming quality control inspection, our QC team observed:
    1. Unusual yellowish discoloration in approximately 25 kg of material from Drum No. 3.
    2. Slight clumping noted — inconsistent with standard IP/BP grade specifications.
    3. Certificate of Analysis shows moisture NMT 0.5%; however, visual inspection suggests moisture ingress during transit.
    <br/><br/>
    <b>Affected Quantity:</b> 25 kg from Drum No. 3<br/>
    <b>Customer Category:</b> API Distributor / Manufacturer
    """
    story.append(Paragraph(desc_text, styles['Normal']))
    story.append(Spacer(1, 15))

    story.append(Paragraph("<b>3. REQUESTED CORRECTIVE ACTION</b>", styles['Heading3']))
    action_text = """1. Immediate root cause investigation report from QA.<br/>
    2. Replacement of affected 25 kg quantity.<br/>
    3. Credit note for defective material.
    """
    story.append(Paragraph(action_text, styles['Normal']))
    
    doc.build(story)

def generate_pdf2(filename):
    doc = SimpleDocTemplate(filename, pagesize=letter, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    styles = getSampleStyleSheet()
    story = []

    title_style = ParagraphStyle('DocTitle', parent=styles['Heading1'], fontName='Helvetica-Bold', fontSize=18, leading=22, textColor=colors.HexColor('#DC2626'), alignment=1)
    story.append(Paragraph("URGENT: PRODUCT QUALITY COMPLAINT", title_style))
    story.append(Paragraph("Apollo Pharmacy Chain — Central Quality Desk", ParagraphStyle('Sub', parent=styles['Normal'], alignment=1)))
    story.append(Spacer(1, 15))

    prod_data = [
        ["Product Name:", "Amoxicillin Trihydrate Capsules"],
        ["Dosage Form & Strength:", "Capsules, 500 mg"],
        ["Batch Number:", "BMX24602"],
        ["Manufacturing Date:", "2026-05-10"],
        ["Expiry Date:", "2028-05-09"],
        ["Reporter:", "Dr. Ananya Rao (Senior Pharmacist)"],
        ["Location:", "Apollo Pharmacy, Branch #104, Mumbai"],
        ["Affected Quantity:", "48 capsules (4 blister strips)"]
    ]
    t_prod = Table(prod_data, colWidths=[160, 360])
    t_prod.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#FEF3C7')),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#F59E0B')),
        ('FONTNAME', (0,0), (0,-1), 'Helvetica-Bold'),
        ('PADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_prod)
    story.append(Spacer(1, 15))

    story.append(Paragraph("<b>COMPLAINT SUMMARY</b>", styles['Heading3']))
    desc_text = """A retail customer returned 4 blister strips of Amoxicillin 500 mg capsules reporting distinct brownish discoloration on capsule shells. 
    The capsules appear soft to touch, indicating potential humidity seal compromise in the packaging strip. 
    The patient did not ingest the capsules."""
    story.append(Paragraph(desc_text, styles['Normal']))

    doc.build(story)

if __name__ == "__main__":
    os.makedirs("demo", exist_ok=True)
    generate_pdf1("demo/complaint_pdf_1.pdf")
    generate_pdf2("demo/complaint_pdf_2.pdf")
    print("Demo PDFs generated successfully!")
