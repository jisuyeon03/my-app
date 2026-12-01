import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, GraduationCap, MapPin, ShieldCheck } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { CAMPUS_SPOTS, INHA_MAJORS, STUDENT_YEARS } from '../constants/inhaData';
import { StudentProfile } from '../types';
import { fetchOrCreateProfile } from '../services/marketService';

interface OnboardingViewProps {
  onAuthenticated: (profile: StudentProfile) => void;
  onContinueAsGuest: () => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  onAuthenticated,
  onContinueAsGuest,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [major, setMajor] = useState(INHA_MAJORS[0]);
  const [studentYear, setStudentYear] = useState(STUDENT_YEARS[2]);
  const [preferredSpot, setPreferredSpot] = useState(CAMPUS_SPOTS[0]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password.trim()) {
      setErrorMsg('이메일과 비밀번호를 입력해 주세요.');
      return;
    }

    if (mode === 'signup' && password.length < 6) {
      setErrorMsg('비밀번호는 6자 이상으로 설정해 주세요.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        if (data.user) {
          const meta = data.user.user_metadata || {};
          const profile = await fetchOrCreateProfile(data.user.id, {
            email: data.user.email || email.trim(),
            nickname: meta.nickname || email.split('@')[0],
            major: meta.major || INHA_MAJORS[0],
            student_year: meta.student_year || '24학번',
            preferred_spot: meta.preferred_spot || CAMPUS_SPOTS[0],
          });
          onAuthenticated(profile);
        }
      } else {
        const cleanNickname = nickname.trim() || email.split('@')[0];
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              nickname: cleanNickname,
              major,
              student_year: studentYear,
              preferred_spot: preferredSpot,
            },
          },
        });
        if (error) throw error;

        if (data.user) {
          const profile = await fetchOrCreateProfile(data.user.id, {
            email: data.user.email || email.trim(),
            nickname: cleanNickname,
            major,
            student_year: studentYear,
            preferred_spot: preferredSpot,
          });
          onAuthenticated(profile);
        } else {
          setErrorMsg('가입이 완료되었습니다. 이메일을 확인한 뒤 로그인해 주세요.');
          setMode('login');
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '인증 처리 중 오류가 발생했습니다.';
      if (msg.toLowerCase().includes('invalid login credentials')) {
        setErrorMsg('이메일 또는 비밀번호가 일치하지 않습니다.');
      } else if (msg.toLowerCase().includes('already registered')) {
        setErrorMsg('이미 가입된 이메일입니다. 로그인으로 전환해 주세요.');
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Brand & Campus Intro */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#005BAC] text-white flex items-center justify-center font-extrabold text-lg tracking-tight">
              IT
            </div>
            <div>
              <p className="text-xs font-semibold text-[#005BAC] tracking-wide">
                INHA TECHNICAL COLLEGE
              </p>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                인하공전 마켓
              </h1>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-snug text-balance">
              우리 캠퍼스 안에서
              <br />
              가장 빠른 학우 직거래
            </h2>
            <p className="text-base text-slate-600 leading-relaxed max-w-md">
              전공서적과 실습 기자재부터 자취 생활용품까지, 공강 시간에 7호관과 학생회관 앞에서 안전하게 직거래하세요.
            </p>
          </div>

          <div className="space-y-3.5 pt-2">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#005BAC] flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">학과·학번 기반 학우 프로필</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  같은 과 선후배와 믿고 거래하는 캠퍼스 전용 마켓
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#005BAC] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">택배비 없는 교내 직거래</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  7호관 로비, 본관, 종합실습관 등 원하는 장소에서 바로 만남
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#005BAC] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">실시간 1:1 캠퍼스 채팅</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  연락처 노출 없이 앱 내 실시간 채팅으로 빠르게 약속 잡기
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
            {/* Segmented Mode Switch */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                }}
                className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                로그인
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg(null);
                }}
                className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === 'signup'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                학우 회원가입
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  이메일
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@inha.edu 또는 개인 이메일"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#005BAC] focus:ring-2 focus:ring-[#005BAC]/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  비밀번호
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="6자 이상 입력"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#005BAC] focus:ring-2 focus:ring-[#005BAC]/15"
                />
              </div>

              {mode === 'signup' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      닉네임
                    </label>
                    <input
                      type="text"
                      required
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="예: 컴공24_하늘"
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#005BAC] focus:ring-2 focus:ring-[#005BAC]/15"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        소속 학과
                      </label>
                      <select
                        value={major}
                        onChange={(e) => setMajor(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#005BAC]"
                      >
                        {INHA_MAJORS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        학번
                      </label>
                      <select
                        value={studentYear}
                        onChange={(e) => setStudentYear(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#005BAC]"
                      >
                        {STUDENT_YEARS.map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      선호 직거래 장소
                    </label>
                    <select
                      value={preferredSpot}
                      onChange={(e) => setPreferredSpot(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#005BAC]"
                    >
                      {CAMPUS_SPOTS.map((spot) => (
                        <option key={spot} value={spot}>
                          {spot}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {errorMsg && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl bg-[#005BAC] hover:bg-[#004687] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
              >
                <span>
                  {loading
                    ? '처리 중...'
                    : mode === 'login'
                    ? '인하공전 마켓 시작하기'
                    : '회원가입 완료'}
                </span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="mt-5 pt-5 border-t border-slate-100 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onContinueAsGuest}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium text-sm transition-colors"
              >
                로그인 없이 마켓 둘러보기
              </button>
              <p className="text-xs text-slate-400 text-center flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#005BAC]" />
                <span>게스트 모드에서도 상품 검색과 상세 보기가 가능합니다</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
