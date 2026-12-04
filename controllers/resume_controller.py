from fastapi import APIRouter, HTTPException
from fastapi import FastAPI, UploadFile, File, Form
from pydantic import BaseModel
import os
import uuid
import shutil
from config.db import get_connection
from helpers.resume_parser import extract_text, extract_skills, extract_key_points
import logging
from typing import Optional, List
logger = logging.getLogger(__name__)
router = APIRouter()

# Pydantic model for request validation
class CandidateSearchRequest(BaseModel):
    job: Optional[int] = None
    experience: Optional[int] = None
    skills: Optional[str] = None
    resumeStatus: Optional[int] = None

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    name:str = Form(...),
    email:str = Form(...),
    mobile:str = Form(...),
    jobId:int = Form(...)):


    # Create unique filename
    ext = os.path.splitext(file.filename)[1]
    unique_name = f"{uuid.uuid4()}{ext}"

    # Full file path
    file_path = f"{UPLOAD_DIR}/{unique_name}"

    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # NLP processing
    text = extract_text(file_path)
    skills = extract_skills(text)
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT job_name,required_skills,min_experience FROM jobs WHERE id = %s", (jobId,))
    job = cursor.fetchone()
    if job:
        skills = [skill.strip().lower() for skill in extract_skills(text)]
        required_skills = [
        skill.strip().lower()
        for skill in job["required_skills"].split(",")
        ]        
        matched_skills = list(set(skills) & set(required_skills))
        missing_skills = list(set(required_skills) - set(skills))
        match_percentage = int((len(matched_skills) / len(required_skills)) * 100)
        key_points = extract_key_points(text)
        required_experience = job["min_experience"]
        required_skills=required_skills
    if name and email and mobile and jobId:
        cursor.execute(
            "INSERT INTO resume (name, email, mobile, jobId, fileName,experience) VALUES (%s, %s, %s, %s, %s, %s)",
            (name, email, mobile, jobId, unique_name, 3)
        )
        cursor.execute(
            "INSERT INTO resume_analyzer (resumeId, jobId, matchSkills, missingSkills, keyPoints, score,candidateSkills) VALUES (LAST_INSERT_ID(), %s, %s, %s, %s, %s, %s)",
            (jobId,",".join(matched_skills), ",".join(missing_skills),"\n".join(key_points),match_percentage,",".join(skills))
        )
        conn.commit()
    return {
        "success": True,
        "message": "Resume uploaded successfully",
        "filename": unique_name,
        "path": file_path,
        "skills":skills,
        "text":text,
        "matchedSkills": matched_skills,
        "missingSkills": missing_skills,
        "matchPercentage": match_percentage,
        "keyPoints": key_points,
        "requiredExperience": required_experience,
        "requiredSkills": required_skills
    }
@router.post("/jobs")
async def get_jobs():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT id, job_name, required_skills, min_experience FROM jobs")
    jobs = cursor.fetchall()
    cursor.close()
    conn.close()  
    return {"jobs": jobs}


# @router.post("/get-candidates")
# async def get_candidates(request: CandidateSearchRequest):
#     """
#     Fetch candidates matching a job based on job ID.
#     Optional filters: experience, skill
#     Calculates match percentage based on skill overlap
#     """
#     try:
#         conn = get_connection()
#         cursor = conn.cursor(dictionary=True)
        
#         # Base query to get candidate info
#         query = """
#             SELECT j.candidateSkills, j.keyPoints, r.name, r.email, r.mobile
#             FROM resume_analyzer as j
#             INNER JOIN resume as r ON r.id = j.resumeId
#             WHERE j.jobId = %s
#         """
        
#         params = [request.job]
        
#         # Optional filtering by skill
#         #if request.skill:
#             #query += " AND j.candidateSkills LIKE %s"
#             #params.append(f"%{request.skill}%")
        
#         # Optional filtering by experience (if available in table)
#         if request.experience:
#             query += " AND r.experience >= %s"
#             params.append(request.experience)
        
        
#         logger.info("Executing query: %s", query)
#         logger.info("With parameters: %s", params)
#         cursor.execute(query, params)
#         candidates = cursor.fetchall()
#         print("Query:", query)
#         print("Params:", params)
#         cursor.close()
#         conn.close()
        
#         #if not candidates:
#            # raise HTTPException(status_code=404, detail="No candidates found for this job")
        
#         # Process candidates and calculate match percentage
#         processed_candidates = []
#         for candidate in candidates:
#             candidate_dict = dict(candidate)
            
#             # Calculate match percentage if skill is provided
#             match_percentage = 0

#         if request.skills:
#             # Skills sent in request: "python,flask"
#             request_skills = [
#                 s.strip().lower()
#                 for s in request.skills.split(",")
#                 if s.strip()
#             ]

#             # Skills stored in DB: "python, flask, mysql"
#             candidate_skills = [
#                 s.strip().lower()
#                 for s in candidate_dict.get("candidateSkills", "").split(",")
#                 if s.strip()
#             ]

#             matched_skills = set(request_skills) & set(candidate_skills)

#             match_percentage = int(
#                 (len(matched_skills) / len(request_skills)) * 100
#             ) if request_skills else 0

#             candidate_dict["matchedSkills"] = list(matched_skills)
#             processed_candidates.append(candidate_dict)
        
#         return {
#             "success": True,
#             "count": len(processed_candidates),
#             "candidates": processed_candidates
#         }
    
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=f"Error fetching candidates: {str(e)}")
@router.post("/get-candidates")
async def get_candidates(request: CandidateSearchRequest):
    """
    Fetch candidates matching a job.
    Optional filters:
        - experience
        - skills (for match percentage calculation)
    """

    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        query = """
            SELECT
                j.resumeStatus,
                j.jobId,
                r.jobId AS resumejobid,
                r.experience,
                j.candidateSkills,
                j.keyPoints,
                r.name,
                r.email,
                r.mobile,
                r.id
            FROM resume_analyzer j
            INNER JOIN resume r
                ON r.id = j.resumeId
            WHERE j.deleted = 0
        """

        params = []

        if request.job is not None:
            query += " AND j.jobId = %s"
            params.append(request.job)

        if request.resumeStatus is not None:
            query += " AND j.resumeStatus = %s"
            params.append(request.resumeStatus)

        # Optional experience filter
        if request.experience is not None:
            query += " AND r.experience >= %s"
            params.append(request.experience)

        logger.info("Executing query: %s", query)
        logger.info("Parameters: %s", params)

        cursor.execute(query, params)
        candidates = cursor.fetchall()

        cursor.close()
        conn.close()

        processed_candidates = []

        for candidate in candidates:

            candidate_dict = dict(candidate)

            candidate_dict["matchedSkills"] = []
            candidate_dict["matchPercentage"] = 0

            # Calculate skill matching only if skills are provided
            if request.skills:

                request_skills = [
                    skill.strip().lower()
                    for skill in request.skills.split(",")
                    if skill.strip()
                ]

                candidate_skills = [
                    skill.strip().lower()
                    for skill in candidate_dict.get(
                        "candidateSkills", ""
                    ).split(",")
                    if skill.strip()
                ]

                matched_skills = list(
                    set(request_skills) & set(candidate_skills)
                )

                match_percentage = (
                    int(
                        (len(matched_skills) / len(request_skills))
                        * 100
                    )
                    if request_skills
                    else 0
                )

                candidate_dict["matchedSkills"] = matched_skills
                candidate_dict["matchPercentage"] = match_percentage

            processed_candidates.append(candidate_dict)

        # Optional: sort by highest skill match
        processed_candidates.sort(
            key=lambda x: x.get("matchPercentage", 0),
            reverse=True
        )

        return {
            "success": True,
            "count": len(processed_candidates),
            "candidates": processed_candidates
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error fetching candidates: {str(e)}"
        )


class InterviewItem(BaseModel):
    resumeId: int
    candidateId: Optional[int] = None
    candidateName: str
    email: str
    mobile: str
    matchPercent: int
    interviewDate: str
    interviewTime: str

class InterviewRequest(BaseModel):
    resumeIds: List[int]
    resumeStatus: int
    interviewSchedules: List[InterviewItem]

@router.post("/save-interview")
async def insert_interview_list(items: InterviewRequest):
    """Batch insert interview entries into the interview_list table and update selected candidate status."""
    if not items.interviewSchedules:
        raise HTTPException(status_code=400, detail="Request body must contain a non-empty array of interviewSchedules")

    insert_values = []
    for item in items.interviewSchedules:
        insert_values.append(
            (
                item.resumeId,
                item.candidateName,
                item.email,
                item.mobile,
                item.matchPercent,
                item.interviewDate,
                item.interviewTime,
            )
        )

    conn = get_connection()
    cursor = conn.cursor()
    cursor.executemany(
        "INSERT INTO interview_list (resumeId, candidateName, email, mobile, matchPercent, interviewDate, interviewTime) VALUES (%s, %s, %s, %s, %s, %s, %s)",
        insert_values,
    )
    inserted_count = len(insert_values)

    if items.resumeIds:
        placeholders = ",".join(["%s"] * len(items.resumeIds))
        update_query = f"UPDATE selectedcandidate SET candidateStatus = 2 WHERE id IN ({placeholders})"
        cursor.execute(update_query, items.resumeIds)

    conn.commit()
    cursor.close()
    conn.close()

    return {
        "success": True,
        "insertedCount": inserted_count,
        "updatedSelectedCandidates": len(items.resumeIds),
        "inserted": len(insert_values),
    }


@router.post("/interview-list")
async def get_interview_list():
    """Fetch interview list entries ordered by interviewDate descending."""
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            "SELECT resumeId, candidateName, email, mobile, matchPercent, interviewDate, interviewTime "
            "FROM interview_list "
            "ORDER BY interviewDate DESC"
        )
        interviews = cursor.fetchall()
        cursor.close()
        conn.close()

        return {
            "success": True,
            "count": len(interviews),
            "interviews": interviews,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching interview list: {str(e)}")


# Model for updating resume status and selecting a candidate
class ResumeSelection(BaseModel):
    resumeId: int
    matchedSkills: list[str]
    matchedPercentage: int
    name: str
    email: str
    mobile: str
    experience: str


class ResumeStatusUpdateRequest(BaseModel):
    resumeIds: list[ResumeSelection]
    resumeStatus: int


@router.post("/update-resume-status")
async def update_resume_status(request: ResumeStatusUpdateRequest):
    """Insert selected candidates and update resume_analyzer status for the given resumeIds."""
    try:
        selections = request.resumeIds or []
        status = request.resumeStatus

        if not selections:
            raise HTTPException(status_code=400, detail="resumeIds is required and cannot be empty")

        insert_values = []
        resume_ids = []

        for selection in selections:
            if not isinstance(selection.matchedSkills, list):
                raise HTTPException(status_code=400, detail="matchedSkills must be a list")
            if not isinstance(selection.matchedPercentage, int):
                raise HTTPException(status_code=400, detail="matchedPercentage must be an integer")

            resume_ids.append(selection.resumeId)
            insert_values.append(
                (
                    selection.resumeId,
                    selection.name,
                    selection.email,
                    selection.mobile,
                    0,
                    ",".join(selection.matchedSkills),
                    selection.matchedPercentage,
                    status
                )
            )

        conn = get_connection()
        cursor = conn.cursor()

        cursor.executemany(
            "INSERT INTO selectedcandidate (resumeId, candidateName, email, mobile, experience, matchedSkills, matchPercent,candidateStatus) VALUES (%s, %s, %s, %s, %s, %s, %s,%s)",
            insert_values,
        )

        placeholders = ",".join(["%s"] * len(resume_ids))
        update_query = f"UPDATE resume_analyzer SET resumeStatus = %s WHERE resumeId IN ({placeholders})"
        update_params = [status] + resume_ids
        cursor.execute(update_query, update_params)

        updated = cursor.rowcount
        conn.commit()
        cursor.close()
        conn.close()

        return {
            "success": True,
            "insertedCount": len(insert_values),
            "resumeAnalyzerUpdated": updated,
            "resumeIds": resume_ids,
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating resume status: {str(e)}")


class ShortlistedCandidatesRequest(BaseModel):
    candidateStatus: Optional[int] = None
    resumeId: Optional[int] = None


@router.post("/shortlisted-candidates")
async def get_shortlisted_candidates(request: ShortlistedCandidatesRequest):
    """Fetch shortlisted candidates from the selectedcandidate table."""
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        query = "SELECT id, resumeId, candidateName, email, mobile, experience, matchedSkills, matchPercent, candidateStatus FROM selectedcandidate WHERE 1 = 1"
        params = []

        if request.candidateStatus is not None:
            query += " AND candidateStatus = %s"
            params.append(request.candidateStatus)

        if request.resumeId is not None:
            query += " AND resumeId = %s"
            params.append(request.resumeId)

        cursor.execute(query, params)
        candidates = cursor.fetchall()
        cursor.close()
        conn.close()

        return {
            "success": True,
            "count": len(candidates),
            "candidates": candidates,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching shortlisted candidates: {str(e)}")