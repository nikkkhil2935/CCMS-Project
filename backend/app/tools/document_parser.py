import os
import re
import email
from email import policy
from email.parser import BytesParser

def parse_pdf(file_path: str) -> str:
    """Extracts text content from a PDF file using pypdf or PyMuPDF."""
    # First try pypdf (pure Python, extremely reliable)
    try:
        from pypdf import PdfReader
        reader = PdfReader(file_path)
        pages_text = []
        for idx, page in enumerate(reader.pages):
            txt = page.extract_text()
            if txt:
                pages_text.append(f"--- PAGE {idx + 1} ---\n{txt}")
        if pages_text:
            return "\n\n".join(pages_text)
    except Exception as e:
        print(f"pypdf extraction error: {e}")

    # Second fallback: PyMuPDF (fitz)
    try:
        import fitz
        doc = fitz.open(file_path)
        text_content = []
        for page_num in range(len(doc)):
            page = doc.load_page(page_num)
            text_content.append(f"--- PAGE {page_num + 1} ---")
            text_content.append(page.get_text("text"))
        doc.close()
        if text_content:
            return "\n".join(text_content)
    except Exception as e:
        print(f"fitz extraction error: {e}")

    # Fallback for plain uncompressed text streams
    try:
        with open(file_path, 'rb') as f:
            raw = f.read().decode('latin-1', errors='ignore')
            text_bits = re.findall(r'\((.*?)\)', raw)
            clean_text = [b for b in text_bits if len(b) > 2 and any(c.isalnum() for c in b)]
            return "Extracted Document Text:\n" + "\n".join(clean_text)
    except Exception as ex:
        return f"Could not extract text from PDF: {ex}"

def parse_eml(file_path: str) -> str:
    """Extracts text content from an email .eml file."""
    try:
        with open(file_path, 'rb') as fp:
            msg = BytesParser(policy=policy.default).parse(fp)
        
        subject = msg.get('subject', 'No Subject')
        sender = msg.get('from', 'Unknown Sender')
        date = msg.get('date', 'Unknown Date')
        
        body = ""
        if msg.is_multipart():
            for part in msg.walk():
                content_type = part.get_content_type()
                content_disposition = str(part.get("Content-Disposition"))
                if content_type == "text/plain" and "attachment" not in content_disposition:
                    body += part.get_content()
        else:
            body = msg.get_content()
            
        return f"EMAIL SUBJECT: {subject}\nFROM: {sender}\nDATE: {date}\n\nBODY:\n{body}"
    except Exception as e:
        return f"Error parsing EML file: {str(e)}"

def parse_document(file_path: str, filename: str) -> str:
    ext = os.path.splitext(filename)[1].lower()
    if ext == ".pdf":
        return parse_pdf(file_path)
    elif ext in [".eml", ".msg"]:
        return parse_eml(file_path)
    elif ext in [".txt", ".md"]:
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                return f.read()
        except Exception:
            with open(file_path, "r", encoding="latin-1") as f:
                return f.read()
    else:
        return f"Unsupported document format: {ext}"
