-- Migration 002: PostgreSQL Row Level Security (RLS) Policies for Si INDO – by Paket Sinau
-- Enforces strict multi-school tenant isolation, role authorization, and exam answer key protection.

-- Helper functions executed with SECURITY DEFINER to prevent recursive RLS evaluation
CREATE OR REPLACE FUNCTION public.is_admin_master()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin_master'
  );
$$;

CREATE OR REPLACE FUNCTION public.has_school_role(target_school_id UUID, target_role TEXT)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.school_memberships sm
    WHERE sm.user_id = auth.uid()
      AND sm.school_id = target_school_id
      AND sm.member_role = target_role
      AND sm.is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.belongs_to_school(target_school_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.school_memberships sm
    WHERE sm.user_id = auth.uid()
      AND sm.school_id = target_school_id
      AND sm.is_active = TRUE
  );
$$;

-- Enable RLS across all tables
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.material_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_package_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapter_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- Schools: Admin Master all; members can view only their own school
CREATE POLICY schools_admin_all ON public.schools FOR ALL USING (public.is_admin_master());
CREATE POLICY schools_member_read ON public.schools FOR SELECT USING (public.belongs_to_school(id));

-- Profiles: Admin Master all; users can view/update own profile; teachers can view profiles in same school
CREATE POLICY profiles_admin_all ON public.profiles FOR ALL USING (public.is_admin_master());
CREATE POLICY profiles_self_read ON public.profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY profiles_self_update ON public.profiles FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY profiles_teacher_school_read ON public.profiles FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.school_memberships sm_target
    JOIN public.school_memberships sm_teacher ON sm_teacher.school_id = sm_target.school_id
    WHERE sm_target.user_id = profiles.id
      AND sm_teacher.user_id = auth.uid()
      AND sm_teacher.member_role = 'guru'
      AND sm_teacher.is_active = TRUE
  )
);

-- Student Profiles: strictly scoped by school_id and user_id; students cannot change school_id
CREATE POLICY student_profiles_admin_all ON public.student_profiles FOR ALL USING (public.is_admin_master());
CREATE POLICY student_profiles_self_read ON public.student_profiles FOR SELECT USING (user_id = auth.uid());
CREATE POLICY student_profiles_teacher_manage ON public.student_profiles FOR ALL
  USING (public.has_school_role(school_id, 'guru'))
  WITH CHECK (public.has_school_role(school_id, 'guru'));

-- Classes & Teacher Assignments: scoped strictly to school_id
CREATE POLICY classes_admin_all ON public.classes FOR ALL USING (public.is_admin_master());
CREATE POLICY classes_school_read ON public.classes FOR SELECT USING (public.belongs_to_school(school_id));
CREATE POLICY classes_teacher_manage ON public.classes FOR ALL
  USING (public.has_school_role(school_id, 'guru'))
  WITH CHECK (public.has_school_role(school_id, 'guru'));

CREATE POLICY teacher_assignments_admin_all ON public.teacher_assignments FOR ALL USING (public.is_admin_master());
CREATE POLICY teacher_assignments_school_read ON public.teacher_assignments FOR SELECT USING (public.has_school_role(school_id, 'guru'));

-- Curriculum & Materials: Admin Master manages; authenticated users read published content
CREATE POLICY chapters_admin_all ON public.chapters FOR ALL USING (public.is_admin_master());
CREATE POLICY chapters_read_published ON public.chapters FOR SELECT USING (is_published = TRUE AND deleted_at IS NULL);
CREATE POLICY materials_admin_all ON public.learning_materials FOR ALL USING (public.is_admin_master());
CREATE POLICY materials_read_published ON public.learning_materials FOR SELECT USING (is_published = TRUE);
CREATE POLICY material_files_admin_all ON public.material_files FOR ALL USING (public.is_admin_master());
CREATE POLICY material_files_read ON public.material_files FOR SELECT USING (auth.uid() IS NOT NULL);

-- Question Bank & Answer Key Protection:
-- Students NEVER have direct SELECT access to raw answer key columns (question_options.is_correct, question_categories.correct_category).
-- Question reading during practice/exam is served through security-definer RPC or backend API after validating exam session status!
CREATE POLICY questions_admin_all ON public.questions FOR ALL USING (public.is_admin_master());
CREATE POLICY question_options_admin_all ON public.question_options FOR ALL USING (public.is_admin_master());
CREATE POLICY question_categories_admin_all ON public.question_categories FOR ALL USING (public.is_admin_master());

-- Exam Packages & Assignments
CREATE POLICY exam_packages_admin_all ON public.exam_packages FOR ALL USING (public.is_admin_master());
CREATE POLICY exam_packages_read_active ON public.exam_packages FOR SELECT USING (status IN ('aktif', 'selesai') AND deleted_at IS NULL);

CREATE POLICY exam_assignments_admin_all ON public.exam_assignments FOR ALL USING (public.is_admin_master());
CREATE POLICY exam_assignments_teacher_manage ON public.exam_assignments FOR ALL
  USING (public.has_school_role(school_id, 'guru'))
  WITH CHECK (public.has_school_role(school_id, 'guru'));
CREATE POLICY exam_assignments_student_read ON public.exam_assignments FOR SELECT
  USING (public.belongs_to_school(school_id));

-- Exam Sessions, Answers, Learning Progress, Chapter Attempts, Results, Student Badges
-- Students can only read/write their own rows within their verified school_id. Teachers can read their own school_id only.
CREATE POLICY exam_sessions_admin_all ON public.exam_sessions FOR ALL USING (public.is_admin_master());
CREATE POLICY exam_sessions_student_own ON public.exam_sessions FOR ALL
  USING (student_id = auth.uid() AND public.belongs_to_school(school_id))
  WITH CHECK (student_id = auth.uid() AND public.belongs_to_school(school_id));
CREATE POLICY exam_sessions_teacher_read ON public.exam_sessions FOR SELECT
  USING (public.has_school_role(school_id, 'guru'));

CREATE POLICY student_answers_admin_all ON public.student_answers FOR ALL USING (public.is_admin_master());
CREATE POLICY student_answers_student_own ON public.student_answers FOR ALL
  USING (student_id = auth.uid() AND public.belongs_to_school(school_id))
  WITH CHECK (student_id = auth.uid() AND public.belongs_to_school(school_id));
CREATE POLICY student_answers_teacher_read ON public.student_answers FOR SELECT
  USING (public.has_school_role(school_id, 'guru'));

CREATE POLICY learning_progress_admin_all ON public.learning_progress FOR ALL USING (public.is_admin_master());
CREATE POLICY learning_progress_student_own ON public.learning_progress FOR ALL
  USING (student_id = auth.uid() AND public.belongs_to_school(school_id))
  WITH CHECK (student_id = auth.uid() AND public.belongs_to_school(school_id));
CREATE POLICY learning_progress_teacher_read ON public.learning_progress FOR SELECT
  USING (public.has_school_role(school_id, 'guru'));

CREATE POLICY chapter_attempts_admin_all ON public.chapter_attempts FOR ALL USING (public.is_admin_master());
CREATE POLICY chapter_attempts_student_own ON public.chapter_attempts FOR SELECT
  USING (student_id = auth.uid() AND public.belongs_to_school(school_id));
CREATE POLICY chapter_attempts_teacher_read ON public.chapter_attempts FOR SELECT
  USING (public.has_school_role(school_id, 'guru'));

CREATE POLICY exam_results_admin_all ON public.exam_results FOR ALL USING (public.is_admin_master());
CREATE POLICY exam_results_student_own ON public.exam_results FOR SELECT
  USING (student_id = auth.uid() AND public.belongs_to_school(school_id));
CREATE POLICY exam_results_teacher_read ON public.exam_results FOR SELECT
  USING (public.has_school_role(school_id, 'guru'));

CREATE POLICY badges_read_all ON public.badges FOR SELECT USING (TRUE);
CREATE POLICY badges_admin_write ON public.badges FOR ALL USING (public.is_admin_master());

CREATE POLICY student_badges_admin_all ON public.student_badges FOR ALL USING (public.is_admin_master());
CREATE POLICY student_badges_student_own ON public.student_badges FOR SELECT
  USING (student_id = auth.uid() AND public.belongs_to_school(school_id));
CREATE POLICY student_badges_teacher_read ON public.student_badges FOR SELECT
  USING (public.has_school_role(school_id, 'guru'));

-- Schedules & Announcements (global when school_id IS NULL, or school-scoped)
CREATE POLICY schedules_admin_all ON public.activity_schedules FOR ALL USING (public.is_admin_master());
CREATE POLICY schedules_read_scoped ON public.activity_schedules FOR SELECT
  USING (school_id IS NULL OR public.belongs_to_school(school_id));

CREATE POLICY announcements_admin_all ON public.announcements FOR ALL USING (public.is_admin_master());
CREATE POLICY announcements_read_scoped ON public.announcements FOR SELECT
  USING (is_published = TRUE AND (school_id IS NULL OR public.belongs_to_school(school_id)));

-- Activity Logs & App Settings
CREATE POLICY activity_logs_admin_all ON public.activity_logs FOR ALL USING (public.is_admin_master());
CREATE POLICY app_settings_read_all ON public.app_settings FOR SELECT USING (TRUE);
CREATE POLICY app_settings_admin_write ON public.app_settings FOR ALL USING (public.is_admin_master());
