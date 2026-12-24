export type PublicationStatus = 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'NEEDS_REVIEW' | 'REJECTED';
export type CollegeType = 'PRIVATE' | 'GOVERNMENT' | 'DEEMED' | 'AUTONOMOUS' | 'PUBLIC_PRIVATE';
export type LeadStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'INTERESTED'
  | 'FOLLOW_UP_REQUIRED'
  | 'CONVERTED'
  | 'NOT_INTERESTED'
  | 'CLOSED';
export type AccountStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type ScholarshipType = 'MERIT' | 'NEED_BASED' | 'CATEGORY_BASED' | 'OTHER';
export type ScholarshipAmountType = 'FIXED' | 'PERCENTAGE' | 'VARIABLE';
export type StudyMode = 'Regular' | 'Online' | 'Distance' | 'Hybrid';

export interface Database {
  public: {
    Tables: {
      admin_roles: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          is_system: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          is_system?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['admin_roles']['Insert']>;
        Relationships: [];
      };
      admin_permissions: {
        Row: {
          id: string;
          module: string;
          action: string;
          slug: string;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          module: string;
          action: string;
          slug: string;
          description?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['admin_permissions']['Insert']>;
        Relationships: [];
      };
      admin_role_permissions: {
        Row: {
          id: string;
          role_id: string;
          permission_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          role_id: string;
          permission_id: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['admin_role_permissions']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'admin_role_permissions_role_id_fkey';
            columns: ['role_id'];
            isOneToOne: false;
            referencedRelation: 'admin_roles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'admin_role_permissions_permission_id_fkey';
            columns: ['permission_id'];
            isOneToOne: false;
            referencedRelation: 'admin_permissions';
            referencedColumns: ['id'];
          }
        ];
      };
      admin_profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          avatar_url: string | null;
          phone: string | null;
          role_id: string;
          is_active: boolean;
          last_login_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          avatar_url?: string | null;
          phone?: string | null;
          role_id: string;
          is_active?: boolean;
          last_login_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['admin_profiles']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'admin_profiles_role_id_fkey';
            columns: ['role_id'];
            isOneToOne: false;
            referencedRelation: 'admin_roles';
            referencedColumns: ['id'];
          }
        ];
      };
      course_categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['course_categories']['Insert']>;
        Relationships: [];
      };
      courses: {
        Row: {
          id: string;
          name: string;
          slug: string;
          category_id: string | null;
          level: string;
          stream: string;
          degree: string;
          duration: string;
          eligibility: string | null;
          description: string | null;
          career_opportunities: string | null;
          entrance_exams: string[];
          seo_title: string | null;
          seo_description: string | null;
          status: PublicationStatus;
          created_by: string | null;
          deleted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          category_id?: string | null;
          level: string;
          stream: string;
          degree: string;
          duration: string;
          eligibility?: string | null;
          description?: string | null;
          career_opportunities?: string | null;
          entrance_exams?: string[];
          seo_title?: string | null;
          seo_description?: string | null;
          status?: PublicationStatus;
          created_by?: string | null;
          deleted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['courses']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'courses_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'course_categories';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'courses_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'admin_profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      colleges: {
        Row: {
          id: string;
          name: string;
          slug: string;
          code: string | null;
          logo_url: string | null;
          cover_image_url: string | null;
          college_type: CollegeType;
          category: string | null;
          established_year: number | null;
          official_website: string | null;
          contact_email: string | null;
          contact_phone: string | null;
          affiliated_university: string | null;
          accreditation: string | null;
          is_featured: boolean;
          featured_rank: number | null;
          brochure_url: string | null;
          short_description: string | null;
          full_description: string | null;
          about_college: string | null;
          key_highlights: string | null;
          mission: string | null;
          vision: string | null;
          information_source: string | null;
          source_url: string | null;
          last_verified_at: string | null;
          verification_status: VerificationStatus;
          internal_notes: string | null;
          status: PublicationStatus;
          views_count: number;
          created_by: string | null;
          deleted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          code?: string | null;
          logo_url?: string | null;
          cover_image_url?: string | null;
          college_type?: CollegeType;
          category?: string | null;
          established_year?: number | null;
          official_website?: string | null;
          contact_email?: string | null;
          contact_phone?: string | null;
          affiliated_university?: string | null;
          accreditation?: string | null;
          is_featured?: boolean;
          featured_rank?: number | null;
          brochure_url?: string | null;
          short_description?: string | null;
          full_description?: string | null;
          about_college?: string | null;
          key_highlights?: string | null;
          mission?: string | null;
          vision?: string | null;
          information_source?: string | null;
          source_url?: string | null;
          last_verified_at?: string | null;
          verification_status?: VerificationStatus;
          internal_notes?: string | null;
          status?: PublicationStatus;
          views_count?: number;
          created_by?: string | null;
          deleted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['colleges']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'colleges_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'admin_profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      college_locations: {
        Row: {
          id: string;
          college_id: string;
          country: string;
          state: string;
          city: string;
          full_address: string | null;
          pin_code: string | null;
          latitude: number | null;
          longitude: number | null;
          google_maps_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          college_id: string;
          country?: string;
          state: string;
          city: string;
          full_address?: string | null;
          pin_code?: string | null;
          latitude?: number | null;
          longitude?: number | null;
          google_maps_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['college_locations']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'college_locations_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: true;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          }
        ];
      };
      college_courses: {
        Row: {
          id: string;
          college_id: string;
          course_id: string;
          degree: string | null;
          specialization: string | null;
          duration: string | null;
          eligibility: string | null;
          entrance_exam: string | null;
          total_seats: number | null;
          study_mode: StudyMode | null;
          program_group: string | null;
          work_experience_required: string | null;
          course_description: string | null;
          application_url: string | null;
          academic_year: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          college_id: string;
          course_id: string;
          degree?: string | null;
          specialization?: string | null;
          duration?: string | null;
          eligibility?: string | null;
          entrance_exam?: string | null;
          total_seats?: number | null;
          study_mode?: StudyMode | null;
          program_group?: string | null;
          work_experience_required?: string | null;
          course_description?: string | null;
          application_url?: string | null;
          academic_year?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['college_courses']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'college_courses_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'college_courses_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          }
        ];
      };
      college_fees: {
        Row: {
          id: string;
          college_id: string;
          college_course_id: string | null;
          annual_fee: number | null;
          total_fee: number | null;
          currency: string;
          fee_notes: string | null;
          academic_year: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          college_id: string;
          college_course_id?: string | null;
          annual_fee?: number | null;
          total_fee?: number | null;
          currency?: string;
          fee_notes?: string | null;
          academic_year?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['college_fees']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'college_fees_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'college_fees_college_course_id_fkey';
            columns: ['college_course_id'];
            isOneToOne: false;
            referencedRelation: 'college_courses';
            referencedColumns: ['id'];
          }
        ];
      };
      college_medical_details: {
        Row: {
          id: string;
          college_id: string;
          medical_course_types: string[];
          mbbs_intake: number | null;
          pg_seats: number | null;
          neet_requirement: string | null;
          counselling_authority: string | null;
          counselling_process: string | null;
          internship_details: string | null;
          attached_hospital: string | null;
          hospital_beds: number | null;
          clinical_facilities: string | null;
          medical_departments: string[];
          recognized_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          college_id: string;
          medical_course_types?: string[];
          mbbs_intake?: number | null;
          pg_seats?: number | null;
          neet_requirement?: string | null;
          counselling_authority?: string | null;
          counselling_process?: string | null;
          internship_details?: string | null;
          attached_hospital?: string | null;
          hospital_beds?: number | null;
          clinical_facilities?: string | null;
          medical_departments?: string[];
          recognized_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['college_medical_details']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'college_medical_details_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: true;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          }
        ];
      };
      college_admissions: {
        Row: {
          id: string;
          college_id: string;
          academic_year: string | null;
          admission_process: string | null;
          eligibility_criteria: string | null;
          entrance_exams: string[];
          application_start_date: string | null;
          application_end_date: string | null;
          application_url: string | null;
          counselling_details: string | null;
          required_documents: string | null;
          notification_title: string | null;
          status: PublicationStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          college_id: string;
          academic_year?: string | null;
          admission_process?: string | null;
          eligibility_criteria?: string | null;
          entrance_exams?: string[];
          application_start_date?: string | null;
          application_end_date?: string | null;
          application_url?: string | null;
          counselling_details?: string | null;
          required_documents?: string | null;
          notification_title?: string | null;
          status?: PublicationStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['college_admissions']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'college_admissions_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          }
        ];
      };
      college_placements: {
        Row: {
          id: string;
          college_id: string;
          placement_year: number | null;
          average_package: number | null;
          median_package: number | null;
          highest_package: number | null;
          placement_percentage: number | null;
          top_recruiters: string[];
          placement_report_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          college_id: string;
          placement_year?: number | null;
          average_package?: number | null;
          median_package?: number | null;
          highest_package?: number | null;
          placement_percentage?: number | null;
          top_recruiters?: string[];
          placement_report_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['college_placements']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'college_placements_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          }
        ];
      };
      college_rankings: {
        Row: {
          id: string;
          college_id: string;
          agency: string;
          rank_position: string;
          ranking_year: number | null;
          accreditation: string | null;
          naac_grade: string | null;
          nirf_ranking: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          college_id: string;
          agency: string;
          rank_position: string;
          ranking_year?: number | null;
          accreditation?: string | null;
          naac_grade?: string | null;
          nirf_ranking?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['college_rankings']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'college_rankings_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          }
        ];
      };
      college_facilities: {
        Row: {
          id: string;
          college_id: string;
          name: string;
          is_available: boolean;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          college_id: string;
          name: string;
          is_available?: boolean;
          description?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['college_facilities']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'college_facilities_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          }
        ];
      };
      college_gallery: {
        Row: {
          id: string;
          college_id: string;
          image_url: string;
          storage_path: string | null;
          title: string | null;
          caption: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          college_id: string;
          image_url: string;
          storage_path?: string | null;
          title?: string | null;
          caption?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['college_gallery']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'college_gallery_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          }
        ];
      };
      college_reviews: {
        Row: {
          id: string;
          college_id: string;
          user_id: string;
          rating: number;
          review_title: string;
          review_content: string;
          course_id: string | null;
          academic_year: string | null;
          status: ReviewStatus;
          admin_response: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          college_id: string;
          user_id: string;
          rating: number;
          review_title: string;
          review_content: string;
          course_id?: string | null;
          academic_year?: string | null;
          status?: ReviewStatus;
          admin_response?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['college_reviews']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'college_reviews_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'college_reviews_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'college_reviews_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          }
        ];
      };
      college_scholarships: {
        Row: {
          id: string;
          college_id: string;
          name: string;
          description: string;
          scholarship_type: ScholarshipType;
          amount: number | null;
          amount_type: ScholarshipAmountType;
          eligibility_criteria: string | null;
          application_start_date: string | null;
          application_deadline: string | null;
          application_url: string | null;
          status: Extract<PublicationStatus, 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'>;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          college_id: string;
          name: string;
          description: string;
          scholarship_type?: ScholarshipType;
          amount?: number | null;
          amount_type?: ScholarshipAmountType;
          eligibility_criteria?: string | null;
          application_start_date?: string | null;
          application_deadline?: string | null;
          application_url?: string | null;
          status?: Extract<PublicationStatus, 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'>;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['college_scholarships']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'college_scholarships_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          }
        ];
      };
      exam_categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['exam_categories']['Insert']>;
        Relationships: [];
      };
      exams: {
        Row: {
          id: string;
          name: string;
          slug: string;
          logo_url: string | null;
          category: string;
          category_id: string | null;
          conducting_authority: string | null;
          exam_mode: string | null;
          eligibility: string | null;
          syllabus: string | null;
          exam_pattern: string | null;
          application_process: string | null;
          official_website: string | null;
          seo_title: string | null;
          seo_description: string | null;
          status: PublicationStatus;
          views_count: number;
          created_by: string | null;
          deleted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          logo_url?: string | null;
          category: string;
          category_id?: string | null;
          conducting_authority?: string | null;
          exam_mode?: string | null;
          eligibility?: string | null;
          syllabus?: string | null;
          exam_pattern?: string | null;
          application_process?: string | null;
          official_website?: string | null;
          seo_title?: string | null;
          seo_description?: string | null;
          status?: PublicationStatus;
          views_count?: number;
          created_by?: string | null;
          deleted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['exams']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'exams_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'exam_categories';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'exams_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'admin_profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      exam_dates: {
        Row: {
          id: string;
          exam_id: string;
          title: string;
          event_type: string;
          event_date: string | null;
          end_date: string | null;
          is_tentative: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          exam_id: string;
          title: string;
          event_type: string;
          event_date?: string | null;
          end_date?: string | null;
          is_tentative?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['exam_dates']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'exam_dates_exam_id_fkey';
            columns: ['exam_id'];
            isOneToOne: false;
            referencedRelation: 'exams';
            referencedColumns: ['id'];
          }
        ];
      };
      exam_colleges: {
        Row: {
          id: string;
          exam_id: string;
          college_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          exam_id: string;
          college_id: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['exam_colleges']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'exam_colleges_exam_id_fkey';
            columns: ['exam_id'];
            isOneToOne: false;
            referencedRelation: 'exams';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'exam_colleges_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          }
        ];
      };
      exam_faqs: {
        Row: {
          id: string;
          exam_id: string;
          question: string;
          answer: string;
          display_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          exam_id: string;
          question: string;
          answer: string;
          display_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['exam_faqs']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'exam_faqs_exam_id_fkey';
            columns: ['exam_id'];
            isOneToOne: false;
            referencedRelation: 'exams';
            referencedColumns: ['id'];
          }
        ];
      };
      predictor_categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          exam_id: string | null;
          description: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          exam_id?: string | null;
          description?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['predictor_categories']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'predictor_categories_exam_id_fkey';
            columns: ['exam_id'];
            isOneToOne: false;
            referencedRelation: 'exams';
            referencedColumns: ['id'];
          }
        ];
      };
      predictor_rules: {
        Row: {
          id: string;
          predictor_category_id: string;
          academic_year: number;
          domicile_rule: string;
          quota_name: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          predictor_category_id: string;
          academic_year: number;
          domicile_rule: string;
          quota_name: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['predictor_rules']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'predictor_rules_predictor_category_id_fkey';
            columns: ['predictor_category_id'];
            isOneToOne: false;
            referencedRelation: 'predictor_categories';
            referencedColumns: ['id'];
          }
        ];
      };
      cutoff_data: {
        Row: {
          id: string;
          predictor_category_id: string | null;
          college_id: string;
          course_id: string | null;
          exam_id: string | null;
          academic_year: number;
          round_number: number;
          category_name: string;
          domicile: string;
          opening_rank: number;
          closing_rank: number;
          source_url: string | null;
          is_verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          predictor_category_id?: string | null;
          college_id: string;
          course_id?: string | null;
          exam_id?: string | null;
          academic_year: number;
          round_number?: number;
          category_name: string;
          domicile?: string;
          opening_rank: number;
          closing_rank: number;
          source_url?: string | null;
          is_verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['cutoff_data']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'cutoff_data_predictor_category_id_fkey';
            columns: ['predictor_category_id'];
            isOneToOne: false;
            referencedRelation: 'predictor_categories';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'cutoff_data_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'cutoff_data_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'cutoff_data_exam_id_fkey';
            columns: ['exam_id'];
            isOneToOne: false;
            referencedRelation: 'exams';
            referencedColumns: ['id'];
          }
        ];
      };
      predictor_history: {
        Row: {
          id: string;
          user_id: string | null;
          exam_id: string | null;
          predictor_category_id: string | null;
          academic_year: number;
          user_rank: number;
          category_name: string;
          domicile: string;
          matched_college_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          exam_id?: string | null;
          predictor_category_id?: string | null;
          academic_year: number;
          user_rank: number;
          category_name: string;
          domicile?: string;
          matched_college_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['predictor_history']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'predictor_history_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'predictor_history_exam_id_fkey';
            columns: ['exam_id'];
            isOneToOne: false;
            referencedRelation: 'exams';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'predictor_history_predictor_category_id_fkey';
            columns: ['predictor_category_id'];
            isOneToOne: false;
            referencedRelation: 'predictor_categories';
            referencedColumns: ['id'];
          }
        ];
      };
      blog_categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['blog_categories']['Insert']>;
        Relationships: [];
      };
      blog_tags: {
        Row: {
          id: string;
          name: string;
          slug: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['blog_tags']['Insert']>;
        Relationships: [];
      };
      blogs: {
        Row: {
          id: string;
          title: string;
          slug: string;
          short_description: string | null;
          featured_image_url: string | null;
          author_id: string | null;
          author_name: string | null;
          category_id: string | null;
          tags: string[];
          content: string;
          table_of_contents: Record<string, unknown>[];
          related_college_ids: string[];
          related_exam_ids: string[];
          seo_title: string | null;
          seo_description: string | null;
          canonical_url: string | null;
          status: PublicationStatus;
          published_at: string | null;
          scheduled_at: string | null;
          views_count: number;
          deleted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          short_description?: string | null;
          featured_image_url?: string | null;
          author_id?: string | null;
          author_name?: string | null;
          category_id?: string | null;
          tags?: string[];
          content: string;
          table_of_contents?: Record<string, unknown>[];
          related_college_ids?: string[];
          related_exam_ids?: string[];
          seo_title?: string | null;
          seo_description?: string | null;
          canonical_url?: string | null;
          status?: PublicationStatus;
          published_at?: string | null;
          scheduled_at?: string | null;
          views_count?: number;
          deleted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['blogs']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'blogs_author_id_fkey';
            columns: ['author_id'];
            isOneToOne: false;
            referencedRelation: 'admin_profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'blogs_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'blog_categories';
            referencedColumns: ['id'];
          }
        ];
      };
      faqs: {
        Row: {
          id: string;
          question: string;
          answer: string;
          category: string;
          college_id: string | null;
          course_id: string | null;
          exam_id: string | null;
          display_order: number;
          is_active: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          question: string;
          answer: string;
          category?: string;
          college_id?: string | null;
          course_id?: string | null;
          exam_id?: string | null;
          display_order?: number;
          is_active?: boolean;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['faqs']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'faqs_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'faqs_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'faqs_exam_id_fkey';
            columns: ['exam_id'];
            isOneToOne: false;
            referencedRelation: 'exams';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'faqs_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'admin_profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          phone: string | null;
          city: string | null;
          state: string | null;
          email_verified: boolean;
          status: AccountStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          phone?: string | null;
          city?: string | null;
          state?: string | null;
          email_verified?: boolean;
          status?: AccountStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      saved_colleges: {
        Row: {
          id: string;
          user_id: string;
          college_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          college_id: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['saved_colleges']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'saved_colleges_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'saved_colleges_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          }
        ];
      };
      college_comparisons: {
        Row: {
          id: string;
          user_id: string;
          college_ids: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          college_ids: string[];
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['college_comparisons']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'college_comparisons_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      comparison_colleges: {
        Row: {
          id: string;
          comparison_id: string;
          college_id: string;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          comparison_id: string;
          college_id: string;
          sort_order?: number;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['comparison_colleges']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'comparison_colleges_comparison_id_fkey';
            columns: ['comparison_id'];
            isOneToOne: false;
            referencedRelation: 'college_comparisons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'comparison_colleges_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          }
        ];
      };
      enquiries: {
        Row: {
          id: string;
          user_id: string | null;
          student_name: string;
          phone: string;
          email: string;
          interested_course_id: string | null;
          interested_course_name: string | null;
          preferred_college_id: string | null;
          preferred_college_name: string | null;
          preferred_location: string | null;
          message: string | null;
          assigned_counsellor_id: string | null;
          lead_status: LeadStatus;
          follow_up_date: string | null;
          source: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          student_name: string;
          phone: string;
          email: string;
          interested_course_id?: string | null;
          interested_course_name?: string | null;
          preferred_college_id?: string | null;
          preferred_college_name?: string | null;
          preferred_location?: string | null;
          message?: string | null;
          assigned_counsellor_id?: string | null;
          lead_status?: LeadStatus;
          follow_up_date?: string | null;
          source?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['enquiries']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'enquiries_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'enquiries_interested_course_id_fkey';
            columns: ['interested_course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'enquiries_preferred_college_id_fkey';
            columns: ['preferred_college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'enquiries_assigned_counsellor_id_fkey';
            columns: ['assigned_counsellor_id'];
            isOneToOne: false;
            referencedRelation: 'admin_profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      enquiry_notes: {
        Row: {
          id: string;
          enquiry_id: string;
          admin_id: string | null;
          note: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          enquiry_id: string;
          admin_id?: string | null;
          note: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['enquiry_notes']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'enquiry_notes_enquiry_id_fkey';
            columns: ['enquiry_id'];
            isOneToOne: false;
            referencedRelation: 'enquiries';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'enquiry_notes_admin_id_fkey';
            columns: ['admin_id'];
            isOneToOne: false;
            referencedRelation: 'admin_profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      enquiry_followups: {
        Row: {
          id: string;
          enquiry_id: string;
          admin_id: string | null;
          scheduled_at: string;
          outcome: string | null;
          is_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          enquiry_id: string;
          admin_id?: string | null;
          scheduled_at: string;
          outcome?: string | null;
          is_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['enquiry_followups']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'enquiry_followups_enquiry_id_fkey';
            columns: ['enquiry_id'];
            isOneToOne: false;
            referencedRelation: 'enquiries';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'enquiry_followups_admin_id_fkey';
            columns: ['admin_id'];
            isOneToOne: false;
            referencedRelation: 'admin_profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      user_notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          notification_type: 'general' | 'admission' | 'exam' | 'enquiry' | 'system';
          action_url: string | null;
          is_read: boolean;
          read_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          message: string;
          notification_type?: 'general' | 'admission' | 'exam' | 'enquiry' | 'system';
          action_url?: string | null;
          is_read?: boolean;
          read_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['user_notifications']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'user_notifications_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      media: {
        Row: {
          id: string;
          file_name: string;
          bucket: string;
          storage_path: string;
          public_url: string;
          mime_type: string;
          size_bytes: number;
          width: number | null;
          height: number | null;
          alt_text: string | null;
          folder: string;
          uploaded_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          file_name: string;
          bucket: string;
          storage_path: string;
          public_url: string;
          mime_type: string;
          size_bytes: number;
          width?: number | null;
          height?: number | null;
          alt_text?: string | null;
          folder?: string;
          uploaded_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['media']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'media_uploaded_by_fkey';
            columns: ['uploaded_by'];
            isOneToOne: false;
            referencedRelation: 'admin_profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      seo_metadata: {
        Row: {
          id: string;
          entity_type: string;
          entity_id: string | null;
          page_key: string | null;
          meta_title: string | null;
          meta_description: string | null;
          focus_keyword: string | null;
          canonical_url: string | null;
          og_image_url: string | null;
          seo_slug: string | null;
          robots_index: boolean;
          robots_follow: boolean;
          include_in_sitemap: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          entity_type: string;
          entity_id?: string | null;
          page_key?: string | null;
          meta_title?: string | null;
          meta_description?: string | null;
          focus_keyword?: string | null;
          canonical_url?: string | null;
          og_image_url?: string | null;
          seo_slug?: string | null;
          robots_index?: boolean;
          robots_follow?: boolean;
          include_in_sitemap?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['seo_metadata']['Insert']>;
        Relationships: [];
      };
      site_settings: {
        Row: {
          id: string;
          setting_key: string;
          setting_group: string;
          setting_value: Record<string, unknown>;
          updated_by: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          setting_key: string;
          setting_group?: string;
          setting_value?: Record<string, unknown>;
          updated_by?: string | null;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['site_settings']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'site_settings_updated_by_fkey';
            columns: ['updated_by'];
            isOneToOne: false;
            referencedRelation: 'admin_profiles';
            referencedColumns: ['id'];
          }
        ];
      };
      activity_logs: {
        Row: {
          id: string;
          admin_id: string | null;
          action: string;
          module: string;
          entity_id: string | null;
          entity_label: string | null;
          metadata: Record<string, unknown>;
          ip_address: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          admin_id?: string | null;
          action: string;
          module: string;
          entity_id?: string | null;
          entity_label?: string | null;
          metadata?: Record<string, unknown>;
          ip_address?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['activity_logs']['Insert']>;
        Relationships: [
          {
            foreignKeyName: 'activity_logs_admin_id_fkey';
            columns: ['admin_id'];
            isOneToOne: false;
            referencedRelation: 'admin_profiles';
            referencedColumns: ['id'];
          }
        ];
      };
    };
    Views: {
      college_rating_stats: {
        Row: {
          college_id: string;
          average_rating: number | null;
          review_count: number;
        };
        Relationships: [
          {
            foreignKeyName: 'college_reviews_college_id_fkey';
            columns: ['college_id'];
            isOneToOne: false;
            referencedRelation: 'colleges';
            referencedColumns: ['id'];
          }
        ];
      };
    };
  };
}
