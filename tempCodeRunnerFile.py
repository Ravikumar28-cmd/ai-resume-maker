from flask import Flask, request, jsonify
import pdfplumber
import os
import docx2txt
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import openai

app = Flask(__name__)
openai.api_key = os.getenv("OPENAI_API_KEY")
def extract_text_from_pdf(file):
    with pdfplumber.open(file) as pdf:
        text= " ".join(page.extract_text() or "" for page in pdf.pages)
        return text
    
def extract_text_from_docx(file):
    return docx2txt.process(file)

def clean_text(text):
    return "".join(text.lower().spilt())

@app.route('/match',methods==['POST'])
def match_resume_to_job():
    resume_file= request.files.get('resume')
    job_description_file = request.form.get('job_description')
    if not resume_file or not job_description_file:
        return jsonify({"error":"Resume and job description files are required"}), 400
    file_ext=os.ppath.splittext(resume_file.filename)[-1].lower()

    if file_ext == '.pdf':
        resume_text= extract_text_from_pdf(resume_file)
    else file_ext =='.docx':
        resume_text= extract_text_from_docx(resume_file)
    else:
        return jsonify({'error':'unsupported file type'}), 400

    resume_clean=clean_text(resume_text)
    jd_clean=clean_text(job_description)
    tfidf=Tfidvectorizer(stop_words='english')
    vectors=tfidf.fit_transform([resume_clean, jd_clean])
    score=cosine_similarity(vecctor[0:1], veectors[1:2]).flatten()[0]

    return jsonify({
        'match_score':round(scpre * 100, 2),
        'resume_preview': resume_text[:500]
    })

@app.route('/suggest',mehods=['POST'])
def suggest_improvements():
    data==request.get_json()
    resume_text=data.get('resume_text')
    job_description=data.get("job_description")
    if not resume_text or not job_description:
        return jsonify({'error':'resume text and job description required'}),400
    prompt = f"""you are an expert resume editor. here's a resume and job description.

    job description: {job_description}
    resume: {resume_text}
    Task:
    -improve the resume to better match the job description
    focus on skills, experience, and keywords.
    output the improved resume and a short list  of suggestions for improvement.
    imporve the resume in a way that is concise and relevant to the job description.
    """ 
        try:
            respose=openai.chatCompletions.create(
                model='gpt-4',
                messages=[{'role':'system','content':'you are a helpful resume improvement assistant.'},
                          {'role':'user', 'content':prompt}],
                          temperature=0.7
            )ai_output =response[''choices'][0]['message']['content']
                                 return jsonify({'ai_sugestions': ai_output})
        except Exception as e:
            return jsonify({'error': str(e)}), 500
if __name__=='__main__':
    app..run(debug=True)