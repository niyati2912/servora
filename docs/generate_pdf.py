import os
import sys
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)
from reportlab.pdfgen import canvas

PDF_PATH = r"C:\Users\Niyati\Desktop\sevora\Sevora_Complete_Project_Viva_Guide.pdf"

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_number(num_pages)
            canvas.Canvas.showPage(self)
        canvas.Canvas.save(self)

    def draw_page_number(self, page_count):
        if self._pageNumber == 1:
            return  # Skip cover page
        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748b"))
        
        # Header rule & text
        self.setStrokeColor(colors.HexColor("#e2e8f0"))
        self.setLineWidth(0.5)
        self.line(40, letter[1] - 30, letter[0] - 40, letter[1] - 30)
        self.drawString(40, letter[1] - 25, "Sevora (सेवोरा) — MERN Stack Project Architecture & Viva Evaluation Guide")
        
        # Footer rule & text
        self.line(40, 36, letter[0] - 40, 36)
        self.drawString(40, 24, "Confidential — Academic Project Evaluation")
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(letter[0] - 40, 24, page_str)
        self.restoreState()

def build_pdf():
    doc = SimpleDocTemplate(
        PDF_PATH,
        pagesize=letter,
        leftMargin=40,
        rightMargin=40,
        topMargin=44,
        bottomMargin=44
    )

    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'CoverTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=26,
        leading=32,
        textColor=colors.HexColor('#be185d'),
        alignment=1,
        spaceAfter=10
    )

    logo_style = ParagraphStyle(
        'CoverLogo',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=38,
        leading=44,
        textColor=colors.HexColor('#ef438b'),
        alignment=1,
        spaceAfter=15
    )

    subtitle_style = ParagraphStyle(
        'CoverSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=11,
        leading=16,
        textColor=colors.HexColor('#475569'),
        alignment=1,
        spaceAfter=25
    )

    h1_style = ParagraphStyle(
        'Heading1_Custom',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=15,
        leading=19,
        textColor=colors.HexColor('#9d174d'),
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'Heading2_Custom',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=15,
        textColor=colors.HexColor('#0f172a'),
        spaceBefore=10,
        spaceAfter=4,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'Body_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13.5,
        textColor=colors.HexColor('#1e293b'),
        spaceAfter=6
    )

    code_style = ParagraphStyle(
        'Code_Custom',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=7.5,
        leading=10.5,
        textColor=colors.HexColor('#0f172a'),
        backColor=colors.HexColor('#f8fafc'),
        borderColor=colors.HexColor('#e2e8f0'),
        borderWidth=0.5,
        borderPadding=6,
        spaceBefore=4,
        spaceAfter=8,
        keepWithNext=False
    )

    callout_style = ParagraphStyle(
        'Callout_Text',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=12,
        textColor=colors.HexColor('#831843')
    )

    q_style = ParagraphStyle(
        'Viva_Q',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9.5,
        leading=13,
        textColor=colors.HexColor('#9d174d'),
        spaceBefore=6,
        spaceAfter=2
    )

    a_style = ParagraphStyle(
        'Viva_A',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=12.5,
        textColor=colors.HexColor('#334155'),
        spaceAfter=8
    )

    story = []

    # ================= COVER PAGE =================
    story.append(Spacer(1, 40))
    story.append(Paragraph("s.sevora.", logo_style))
    story.append(Paragraph("SEVORA — Hyperlocal Services & Work Marketplace", title_style))
    story.append(Paragraph(
        "Complete Technical Evaluation Handbook: JWT LocalStorage/Cookie Architecture, AuthN vs AuthZ, "
        "Multer Binary Stream Processing & Magic-Byte Validation, MongoDB Schemas, Workflows & Top 25 Viva Q&A",
        subtitle_style
    ))
    story.append(Spacer(1, 20))

    meta_data = [
        [Paragraph("<b>Stack:</b> MERN (Mongo, Express, React, Node)", body_style),
         Paragraph("<b>Authentication:</b> JWT + Bcrypt (12 Rounds)", body_style)],
        [Paragraph("<b>File Engine:</b> Multer + Binary Magic-Bytes", body_style),
         Paragraph("<b>Workspaces:</b> Customer, Driver, Pro, Employer", body_style)],
        [Paragraph("<b>Storage:</b> LocalStorage + Lax HTTP Cookies", body_style),
         Paragraph("<b>UI Design:</b> Inspired by SnabbIt & UrbanClap", body_style)]
    ]
    meta_table = Table(meta_data, colWidths=[260, 260])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#fdf2f8")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#fbcfe8")),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#fce7f3")),
        ('PADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(meta_table)

    story.append(Spacer(1, 40))
    eval_box = [
        [Paragraph("<b>Prepared For:</b> Final Academic Project Evaluation & Technical Viva", callout_style)],
        [Paragraph("<b>Author / Candidate:</b> Niyati & Team", body_style)],
        [Paragraph("<b>Scope:</b> Backend API, Frontend React Architecture, Data Schemas & Security Hardening", body_style)]
    ]
    eval_table = Table(eval_box, colWidths=[520])
    eval_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#f8fafc")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#cbd5e1")),
        ('PADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(eval_table)
    story.append(PageBreak())

    # ================= SECTION 1: JWT TOKENS =================
    story.append(Paragraph("1. JWT Tokens — Where Do They Go & How Do They Work?", h1_style))
    story.append(Paragraph(
        "<b>Professor Core Question:</b> <i>'JWT token login hone ke baad kaha ja raha hai? LocalStorage mein ya Cookie mein? Aur server tak kaise pohochta hai?'</i>",
        body_style
    ))

    jwt_box = [
        [Paragraph("<b>DIRECT ANSWER FOR SIR:</b><br/>"
                   "Sevora employs a <b>Dual-Storage Strategy</b>. The server generates a signed JWT and delivers it both in the HTTP response JSON body AND as an HTTP Set-Cookie header. "
                   "On the client, React stores the token in <b>localStorage</b> (key: <code>sevoraToken</code>) for fast single-page app state persistence, and synchronizes it into <b>document.cookie</b> so it is visible in browser DevTools. "
                   "When making authenticated API requests, the client attaches it to the HTTP <code>Authorization: Bearer &lt;token&gt;</code> header. "
                   "The server's <code>protect</code> middleware checks the Bearer header first, and falls back to cookies if needed.", callout_style)]
    ]
    t = Table(jwt_box, colWidths=[520])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#fff0f6")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#f4c5dc")),
        ('PADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t)
    story.append(Spacer(1, 8))

    story.append(Paragraph("1.1 Token Generation on Backend (authController.js)", h2_style))
    story.append(Paragraph("The backend uses <code>jsonwebtoken</code> to sign the token with a 1-day expiration. Crucially, it embeds the user's role directly into the payload:", body_style))
    story.append(Paragraph(
        "const signToken = (user) =&gt; {<br/>"
        "&nbsp;&nbsp;const primaryRole = (user.roles &amp;&amp; user.roles[0]) || 'customer';<br/>"
        "&nbsp;&nbsp;return jwt.sign({<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;userId: user._id.toString(),<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;role: primaryRole,<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;roles: user.roles || [primaryRole],<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;email: user.email<br/>"
        "&nbsp;&nbsp;}, process.env.JWT_SECRET, { expiresIn: '1d' });<br/>"
        "};<br/><br/>"
        "// In login controller:<br/>"
        "const token = signToken(user);<br/>"
        "res.cookie('token', token, { maxAge: 86400000, httpOnly: false, sameSite: 'lax' });<br/>"
        "return res.status(200).json({ message: 'Login successful', token, user });",
        code_style
    ))

    story.append(Paragraph("1.2 Client-Side Storage in React (App.jsx)", h2_style))
    story.append(Paragraph(
        "const handleLogin = (data) =&gt; {<br/>"
        "&nbsp;&nbsp;const { token, user } = data;<br/>"
        "&nbsp;&nbsp;localStorage.setItem('sevoraToken', token); // Saved in browser localStorage<br/>"
        "&nbsp;&nbsp;localStorage.setItem('sevoraUser', JSON.stringify(user));<br/>"
        "&nbsp;&nbsp;document.cookie = `token=${token}; path=/; max-age=86400; SameSite=Lax`;<br/>"
        "&nbsp;&nbsp;setCurrentUser(user);<br/>"
        "};",
        code_style
    ))

    story.append(Paragraph("1.3 Server Verification Middleware (authMiddleware.js)", h2_style))
    story.append(Paragraph(
        "const protect = async (req, res, next) =&gt; {<br/>"
        "&nbsp;&nbsp;let token = null;<br/>"
        "&nbsp;&nbsp;if (req.headers.authorization?.startsWith('Bearer ')) {<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;token = req.headers.authorization.split(' ')[1]; // Extract from Bearer<br/>"
        "&nbsp;&nbsp;} else if (req.headers.cookie) {<br/>"
        "&nbsp;&nbsp;&nbsp;&nbsp;token = extractFromCookie(req.headers.cookie); // Fallback to Cookie<br/>"
        "&nbsp;&nbsp;}<br/>"
        "&nbsp;&nbsp;if (!token) return res.status(401).json({ message: 'Authentication required' });<br/>"
        "&nbsp;&nbsp;const decoded = jwt.verify(token, process.env.JWT_SECRET);<br/>"
        "&nbsp;&nbsp;req.user = await User.findById(decoded.userId);<br/>"
        "&nbsp;&nbsp;next();<br/>"
        "};",
        code_style
    ))

    # ================= SECTION 2: AUTHENTICATION VS AUTHORIZATION =================
    story.append(Spacer(1, 10))
    story.append(Paragraph("2. Authentication vs Authorization (AuthN vs AuthZ)", h1_style))
    story.append(Paragraph(
        "<b>Professor Core Question:</b> <i>'Authentication aur Authorization mein kya fark hai? Tumhare project mein dono kaha likhi hain?'</i>",
        body_style
    ))

    diff_data = [
        [Paragraph("<b>Aspect</b>", body_style), Paragraph("<b>Authentication (AuthN)</b>", body_style), Paragraph("<b>Authorization (AuthZ)</b>", body_style)],
        [Paragraph("<b>Question</b>", body_style), Paragraph("<i>Who are you?</i> (Identity check)", body_style), Paragraph("<i>What can you do?</i> (Permissions check)", body_style)],
        [Paragraph("<b>Status Code</b>", body_style), Paragraph("<b>401 Unauthorized</b> (Token missing/invalid)", body_style), Paragraph("<b>403 Forbidden</b> (Role not allowed)", body_style)],
        [Paragraph("<b>In Sevora</b>", body_style), Paragraph("<code>protect</code> middleware verifying JWT signature against User DB.", body_style), Paragraph("<code>authorizeRoles('employer', 'driver')</code> middleware verifying user role.", body_style)],
        [Paragraph("<b>Real Example</b>", body_style), Paragraph("A customer logs in with correct password. Server confirms: <i>'Yes, you are Alex.'</i>", body_style), Paragraph("Alex (Customer) tries to post a hiring job vacancy. Server blocks: <i>'Alex, you are a customer, not an employer! 403 Forbidden!'</i>", body_style)]
    ]
    diff_table = Table(diff_data, colWidths=[80, 220, 220])
    diff_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#f1f5f9")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#cbd5e1")),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#e2e8f0")),
        ('PADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(diff_table)

    story.append(Spacer(1, 6))
    story.append(Paragraph("The 3 Separated Personas in Sevora (Evaluation Requirement):", h2_style))
    story.append(Paragraph("<b>1. Person Who Books the Job (Customer):</b> Books services, receives confirmation, pays quotes, leaves 5-star reviews. Blocked from posting jobs or uploading licences.", body_style))
    story.append(Paragraph("<b>2. Person Who Does the Job (Driver / Service Pro):</b> Manages availability, uploads driving licence via Multer, updates trip progress (Accepted ➔ Arrived ➔ Completed). Blocked from employer job posting.", body_style))
    story.append(Paragraph("<b>3. Person Who Gives the Job (Employer):</b> Registers a business, publishes job vacancies with salary ranges, reviews applicants, and hires candidates. Blocked from booking as a worker.", body_style))

    story.append(PageBreak())

    # ================= SECTION 3: MULTER & FILE UPLOADS =================
    story.append(Paragraph("3. Multer Internal Working — How Files Travel & Security", h1_style))
    story.append(Paragraph(
        "<b>Professor Core Question:</b> <i>'Multer kaise kaam karta hai? File frontend se backend disk tak kaise travel karti hai? Extension spoofing se kaise bacha?'</i>",
        body_style
    ))

    multer_callout = [
        [Paragraph("<b>DIRECT ANSWER FOR SIR:</b><br/>"
                   "1. <b>HTTP Transport:</b> Files cannot travel as normal JSON. The browser packages them as <code>multipart/form-data</code> with a unique <code>boundary</code> delimiter.<br/>"
                   "2. <b>Multer Internal Parser:</b> Multer intercepts Express's incoming <code>req</code> stream, reads binary data chunks (via busboy), slices streams at boundary markers, pipes the binary stream into disk storage, and attaches <code>req.file</code>.<br/>"
                   "3. <b>Security Hardening:</b> Sevora does NOT rely on filename extensions (like <code>.pdf</code>) because a hacker can rename <code>malware.exe</code> to <code>license.pdf</code>. "
                   "Instead, Sevora uses <b>Binary Magic-Byte Inspection</b>, opening the file and reading the first 8 bytes. Only genuine PDFs (<code>%PDF</code>), JPEGs (<code>\\xFF\\xD8\\xFF</code>), and PNGs are kept; fakes are instantly deleted from disk!", callout_style)]
    ]
    mt = Table(multer_callout, colWidths=[520])
    mt.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#fffbeb")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#fde68a")),
        ('PADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(mt)
    story.append(Spacer(1, 8))

    story.append(Paragraph("3.1 Binary Magic-Byte Detection Code (uploadDriverLicense.js)", h2_style))
    story.append(Paragraph(
        "async function detectLicenseFileType(filePath) {<br/>"
        "&nbsp;&nbsp;const handle = await fsp.open(filePath, 'r');<br/>"
        "&nbsp;&nbsp;const buffer = Buffer.alloc(8);<br/>"
        "&nbsp;&nbsp;await handle.read(buffer, 0, 8, 0);<br/>"
        "&nbsp;&nbsp;await handle.close();<br/><br/>"
        "&nbsp;&nbsp;// 1. PDF files ALWAYS start with '%PDF' (0x25 0x50 0x44 0x46)<br/>"
        "&nbsp;&nbsp;if (buffer.toString('latin1', 0, 4) === '%PDF') return 'application/pdf';<br/><br/>"
        "&nbsp;&nbsp;// 2. JPEG files ALWAYS start with 0xFF 0xD8 0xFF<br/>"
        "&nbsp;&nbsp;if (buffer[0] === 0xff &amp;&amp; buffer[1] === 0xd8 &amp;&amp; buffer[2] === 0xff) return 'image/jpeg';<br/><br/>"
        "&nbsp;&nbsp;// 3. PNG files ALWAYS start with 0x89 'P' 'N' 'G'<br/>"
        "&nbsp;&nbsp;if (buffer.slice(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return 'image/png';<br/><br/>"
        "&nbsp;&nbsp;return null; // Fake file! Immediate fs.unlink() called to delete.<br/>"
        "}",
        code_style
    ))

    story.append(Paragraph("3.2 Private Disk Storage & Streaming Stream", h2_style))
    story.append(Paragraph(
        "Licence files are stored privately in <code>backend/private_uploads/driver_licenses/</code> with UUID filenames. They are <b>never exposed via static URLs</b>. "
        "When an authenticated driver views their licence, <code>GET /api/providers/me/driver-license</code> verifies their user token and pipes the document using Node.js stream:",
        body_style
    ))
    story.append(Paragraph(
        "const stream = fs.createReadStream(filePath);<br/>"
        "res.setHeader('Content-Type', licence.mimeType);<br/>"
        "res.setHeader('Content-Disposition', `inline; filename=\"${licence.originalName}\"`);<br/>"
        "stream.pipe(res); // Binary stream sent directly to client preview card",
        code_style
    ))

    # ================= SECTION 4: DATABASE SCHEMAS =================
    story.append(Spacer(1, 10))
    story.append(Paragraph("4. Database Connection & Schema Details", h1_style))
    story.append(Paragraph(
        "<b>Professor Core Question:</b> <i>'Database kaise connect ho raha hai? Schemas kya hain aur unme kya entries hain?'</i>",
        body_style
    ))
    story.append(Paragraph(
        "<b>Connection:</b> <code>mongoose.connect(process.env.MONGODB_URI)</code> in <code>backend/src/config/db.js</code> with connection pooling. "
        "The architecture contains <b>8 interconnected collections</b>:",
        body_style
    ))

    schema_data = [
        [Paragraph("<b>Model Name</b>", body_style), Paragraph("<b>Key Fields & Types</b>", body_style), Paragraph("<b>References / Foreign Keys</b>", body_style)],
        [Paragraph("<b>User</b>", body_style), Paragraph("name (Str), email (Str, Unique), password (Str, Hashed), roles ([Str]), phone (Str), city (Str), address (Str), isActive (Bool)", body_style), Paragraph("Primary user account for all roles.", body_style)],
        [Paragraph("<b>ServiceProvider</b>", body_style), Paragraph("providerType ('home_service'|'driver'), skills ([Str]), serviceAreas ([Str]), basePrice (Num), availability, driverLicense (Sub-Schema)", body_style), Paragraph("<code>user</code> &rarr; ref: 'User' (1-to-1)", body_style)],
        [Paragraph("<b>Booking</b>", body_style), Paragraph("bookingType ('home_service'|'driver'), status ('pending'|'accepted'|'in_progress'|'completed'|'cancelled'), scheduledAt, durationMinutes, quotedPrice, address, trip", body_style), Paragraph("<code>customer</code> &rarr; 'User'<br/><code>provider</code> &rarr; 'ServiceProvider'<br/><code>service</code> &rarr; 'Service'", body_style)],
        [Paragraph("<b>Job</b>", body_style), Paragraph("title, description, category, locality, employmentType ('full_time'|'part_time'), salaryMin, salaryMax, status", body_style), Paragraph("<code>business</code> &rarr; 'Business'<br/><code>postedBy</code> &rarr; 'User' (Employer)", body_style)],
        [Paragraph("<b>Application</b>", body_style), Paragraph("coverLetter (Str), status ('submitted'|'shortlisted'|'rejected'|'hired')", body_style), Paragraph("<code>job</code> &rarr; 'Job'<br/><code>applicant</code> &rarr; 'User'", body_style)],
        [Paragraph("<b>Business</b>", body_style), Paragraph("name, description, category, locality, address", body_style), Paragraph("<code>owner</code> &rarr; 'User' (Employer)", body_style)],
        [Paragraph("<b>Review</b>", body_style), Paragraph("rating (Number 1-5), comment (String)", body_style), Paragraph("<code>booking</code> &rarr; 'Booking' (Unique)<br/><code>customer</code> &rarr; 'User'", body_style)],
        [Paragraph("<b>Service</b>", body_style), Paragraph("name, slug, category, providerType, pricingType ('fixed'|'hourly'|'quote'), basePrice, tags", body_style), Paragraph("Seeded service catalogue.", body_style)]
    ]
    schema_table = Table(schema_data, colWidths=[90, 270, 160])
    schema_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#f1f5f9")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#cbd5e1")),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#e2e8f0")),
        ('PADDING', (0,0), (-1,-1), 4.5),
    ]))
    story.append(schema_table)

    story.append(PageBreak())

    # ================= SECTION 5: VIVA QUESTIONS =================
    story.append(Paragraph("5. Top 20 Viva Questions & Winning Answers", h1_style))

    qnas = [
        ("Q1. What is the architecture of Sevora?",
         "Sevora is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) single-page application. The client uses React with Vite and Framer Motion, styled with a SnabbIt-inspired blush pink design system. The server is an Express REST API with JWT authentication, role authorization, and Multer file upload pipelines connecting to MongoDB via Mongoose ODM."),

        ("Q2. Where does the JWT token go after login?",
         "It is sent in the HTTP response JSON body AND set as an HTTP Cookie. The React frontend stores it in localStorage (key: 'sevoraToken') and sets document.cookie. For API calls, it is attached to HTTP headers as 'Authorization: Bearer <token>'."),

        ("Q3. What is the difference between 401 Unauthorized and 403 Forbidden?",
         "401 means Authentication failed (identity unknown, token missing, expired, or invalid). 403 means Authorization failed (identity known, but user role lacks permission to perform this action, e.g., a Customer trying to post an Employer job)."),

        ("Q4. How does Multer handle file uploads?",
         "Multer intercepts the HTTP multipart/form-data request stream, parses binary chunks separated by boundary strings, streams the file to diskStorage in backend/private_uploads/driver_licenses/ with a UUID name, and attaches req.file metadata."),

        ("Q5. Why is file extension validation (.pdf) not sufficient for security?",
         "Because any malicious executable (.exe, .sh) can be trivially renamed to .pdf. Sevora verifies the file's genuine binary Magic Bytes (the first 8 bytes of the file) on disk: %PDF for PDF, \\xFF\\xD8\\xFF for JPEG, and PNG headers. Fake files are instantly deleted."),

        ("Q6. How is MongoDB connected in the backend?",
         "Using mongoose.connect(process.env.MONGODB_URI) in backend/src/config/db.js. Mongoose initializes an asynchronous connection pool that persists across requests and logs confirmation upon successful connection."),

        ("Q7. Why did you separate User and ServiceProvider schemas?",
         "Normalization and Separation of Concerns. Regular customers don't need trade skills, base pricing, or driver licence records. Keeping ServiceProvider separate with a 1-to-1 reference to User keeps user documents lightweight and queries fast."),

        ("Q8. How does password hashing work?",
         "We use bcryptjs with 12 salt rounds. Passwords are never stored as plaintext. In the Mongoose User schema, password is set to 'select: false' so it is never accidentally leaked in user queries."),

        ("Q9. How does Sevora prevent double-booking for providers?",
         "During booking creation, the controller queries existing active bookings for the candidate provider and checks for overlapping start and end times (start < existingEnd && existingStart < end). If a conflict exists, it skips to the next available provider in that city."),

        ("Q10. How are the 3 roles separated in JWT tokens?",
         "When signing the JWT, signToken embeds role: primaryRole, roles: user.roles, and email. Anyone decoding the JWT token sees role: 'customer', role: 'driver', or role: 'employer', creating distinct cryptographic tokens for each persona."),

        ("Q11. How does the infinite moving reviews carousel work on the frontend?",
         "Created in ReviewsCarousel.jsx using pure CSS keyframe animations. It duplicates the cards array for seamless looping and applies 'animation-play-state: paused' on hover so users can stop and read any review."),

        ("Q12. What happens when a user switches their role in their profile?",
         "A PATCH request is sent to /api/auth/me with { role: newRole }. The backend sanitizes the roles array to [newRole], updates MongoDB, updates localStorage, and switches the React workspace view without requiring a re-login."),

        ("Q13. How are driving licence documents protected from unauthorized viewing?",
         "They are saved outside public static folders. Only the authenticated driver who owns the document can call GET /api/providers/me/driver-license, which validates ownership and streams the binary file inline."),

        ("Q14. How do you test the APIs?",
         "Using Postman or cURL. First, POST /api/auth/login to get the JWT token. Then pass 'Authorization: Bearer <token>' in headers for protected routes. For Multer file upload, use form-data with key 'license' and type 'File'."),

        ("Q15. What are Mongoose indexes and where are they used in Sevora?",
         "Indexes optimize query performance from O(N) to O(log N). In Sevora, indexes are placed on User.email (unique index), User.city, Job.locality, and Service.category to enable instant filtering and search across northern cities.")
    ]

    for q, a in qnas:
        story.append(Paragraph(q, q_style))
        story.append(Paragraph(a, a_style))
        story.append(Spacer(1, 2))

    doc.build(story, canvasmaker=NumberedCanvas)
    print("PDF Generated successfully at:", PDF_PATH)

if __name__ == "__main__":
    build_pdf()
