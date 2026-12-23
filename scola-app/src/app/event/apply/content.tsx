'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import styled from 'styled-components';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import api from '@/lib/api';

interface Sheet {
  title: string;
  preamble: string;
  terms: { head: string; body: string }[];
  event: string | null;
  company: string;
}

const INK = '#1F1A17';
const SAND = '#F1E8D6';

const Wrap = styled.div`min-height:100vh;display:flex;flex-direction:column;background:#FBF6EC;color:${INK};word-break:keep-all;`;
const Inner = styled.main`flex:1;width:100%;max-width:560px;margin:0 auto;padding:28px 20px 64px;`;
const Head = styled.header`display:flex;align-items:center;gap:12px;margin-bottom:20px;
  img{width:84px;height:auto;flex-shrink:0;}
  small{display:block;font-size:13px;font-weight:800;color:${({ theme }) => theme.colors.primary};}
  h1{margin-top:2px;font-size:24px;font-weight:900;line-height:1.3;}`;
const Card = styled.section`margin-top:14px;padding:20px 18px;border-radius:12px;background:#fff;`;
const H2 = styled.h2`margin-bottom:14px;font-size:17px;font-weight:900;`;
const Preamble = styled.p`margin-bottom:18px;padding-bottom:18px;border-bottom:1px solid ${SAND};font-size:14px;line-height:1.8;color:#4A423C;`;
const Terms = styled.ol`list-style:none;padding:0;display:flex;flex-direction:column;gap:18px;
  li{font-size:14px;line-height:1.8;color:#4A423C;white-space:pre-line;}
  strong{display:block;margin-bottom:4px;font-size:14px;font-weight:800;color:${INK};}`;
const Dated = styled.p`margin-bottom:14px;font-size:14px;line-height:1.8;color:#4A423C;
  b{display:block;margin-top:6px;color:${INK};}`;
const Field = styled.label`display:block;margin-top:14px;&:first-of-type{margin-top:0;}
  span{display:block;margin-bottom:6px;font-size:13px;font-weight:800;}
  em{font-style:normal;color:${({ theme }) => theme.colors.primary};}
  input,textarea,select{width:100%;padding:13px 14px;border:1px solid ${({ theme }) => theme.colors.gray300};border-radius:8px;background:#fff;color:${INK};font-size:16px;font-family:inherit;}
  input:focus,textarea:focus,select:focus{outline:none;border-color:${INK};}
  textarea{min-height:84px;resize:vertical;}`;
const Check = styled.label`display:flex;align-items:flex-start;gap:10px;margin-top:12px;font-size:14px;font-weight:700;line-height:1.6;cursor:pointer;
  input{width:20px;height:20px;margin-top:2px;flex-shrink:0;accent-color:${({ theme }) => theme.colors.primary};}`;
const Pad = styled.div`position:relative;border:2px dashed ${({ theme }) => theme.colors.gray300};border-radius:10px;background:#fff;
  canvas{display:block;width:100%;height:170px;touch-action:none;cursor:crosshair;}
  p{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:14px;color:${({ theme }) => theme.colors.gray400};pointer-events:none;}`;
const PadFoot = styled.div`display:flex;align-items:center;justify-content:space-between;margin-top:8px;font-size:13px;color:#5C524A;
  button{padding:6px 12px;border:1px solid ${({ theme }) => theme.colors.gray300};border-radius:999px;background:#fff;font-size:13px;font-weight:700;cursor:pointer;}`;
const Submit = styled.button`width:100%;margin-top:18px;padding:17px;border:none;border-radius:10px;background:${({ theme }) => theme.colors.primary};color:#fff;font-size:17px;font-weight:900;cursor:pointer;&:disabled{opacity:0.55;cursor:default;}`;
const ErrorText = styled.p`margin-top:14px;font-size:14px;font-weight:700;color:${({ theme }) => theme.colors.primary};text-align:center;`;
const Done = styled.section`margin-top:14px;padding:32px 20px;border-radius:12px;background:#fff;text-align:center;
  img{width:150px;height:auto;margin:0 auto 14px;display:block;}
  h2{font-size:22px;font-weight:900;}
  p{margin-top:10px;font-size:14px;line-height:1.7;color:#4A423C;}
  dl{margin-top:18px;padding:14px 16px;border-radius:10px;background:${SAND};text-align:left;font-size:14px;line-height:1.9;}
  dt{float:left;width:84px;font-weight:800;}`;

export default function ApplyPage() {
  const query = useSearchParams();
  const invite = { name: query.get('name'), place: query.get('place'), key: query.get('key') };
  const inviteKey = `${invite.name}|${invite.place}|${invite.key}`;
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [state, setState] = useState<'idle' | 'sending'>('idle');
  const [error, setError] = useState('');
  const [signed, setSigned] = useState(false);
  const [done, setDone] = useState<{ company: string; representative: string; at: string } | null>(null);
  const today = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date());
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  useEffect(() => {
    api.get('/api/v1/event_agreement', { params: invite }).then((res) => setSheet(res.data.data))
      .catch((err) => setError(err.response?.data?.error || '동의서를 불러오지 못하였습니다. 새로 고침하여 주십시오.'));
  }, [inviteKey]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ratio = window.devicePixelRatio || 1;
    el.width = el.clientWidth * ratio;
    el.height = el.clientHeight * ratio;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
  }, [sheet]);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return [e.clientX - rect.left, e.clientY - rect.top] as const;
  };

  const start = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const [x, y] = point(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
    setSigned(true);
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    const [x, y] = point(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stop = () => { drawing.current = false; };

  const clear = () => {
    const el = canvas.current;
    el?.getContext('2d')?.clearRect(0, 0, el.width, el.height);
    setSigned(false);
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!signed || !canvas.current) return setError('서명란에 서명하여 주십시오.');
    setState('sending');
    setError('');
    const form = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await api.post('/api/v1/event_agreement', { ...form, ...invite, agree: true, signature: canvas.current.toDataURL('image/png') });
      setDone({ company: sheet?.company || '', representative: String(form.representative), at: new Date(res.data.data.signed_at).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }) });
      window.scrollTo(0, 0);
    } catch (err) {
      setError((err as { response?: { data?: { error?: string } } }).response?.data?.error || '제출하지 못하였습니다. 잠시 후 다시 시도하여 주십시오.');
    }
    setState('idle');
  };

  return (
    <Wrap>
      <Navbar />
      <Inner>
        <Head>
          <img src="/brand/shark/write.webp" alt="" />
          <div>
            {sheet?.event && <small>{sheet.event}</small>}
            <h1>{sheet?.title || '후기 이벤트 참여 동의서'}</h1>
          </div>
        </Head>

        {done ? (
          <Done>
            <img src="/brand/shark/bath-sm.webp" alt="" />
            <h2>동의서가 접수되었습니다</h2>
            <p>이벤트에 참여하여 주셔서 감사합니다. 기재하신 연락처로 진행 일정을 안내하여 드리겠습니다.</p>
            <dl>
              <dt>업장명</dt><dd>{done.company}</dd>
              <dt>대표자</dt><dd>{done.representative}</dd>
              <dt>서명 일시</dt><dd>{done.at}</dd>
            </dl>
          </Done>
        ) : sheet && (
          <form onSubmit={submit}>
            <Card>
              <Preamble>{sheet.preamble}</Preamble>
              <Terms>
                {sheet.terms.map((term, i) => (
                  <li key={term.head}><strong>제{i + 1}조 ({term.head})</strong>{term.body}</li>
                ))}
              </Terms>
            </Card>

            <Card>
              <H2>업장 및 대표자 정보</H2>
              <Field><span>업장명 <em>*</em></span><input value={sheet.company} readOnly aria-readonly="true" style={{ background: '#F5F5F5' }} /></Field>
              <Field><span>대표자 성명 <em>*</em></span><input name="representative" required maxLength={30} autoComplete="name" /></Field>
              <Field><span>연락처 <em>*</em></span><input name="phone" type="tel" required maxLength={30} autoComplete="tel" /></Field>
              <Field><span>이메일</span><input name="email" type="email" maxLength={100} autoComplete="email" /></Field>
            </Card>

            <Card>
              <H2>동의 및 서명</H2>
              <Check><input type="checkbox" required />본인은 위 동의서의 내용을 모두 확인하였으며 이에 동의합니다.</Check>
              <Check><input type="checkbox" required />본인은 제10조에 따른 개인정보의 수집과 이용에 동의합니다.</Check>
              <div style={{ height: 18 }} />
              <Dated>위 내용을 확인하고 이벤트 참여에 동의하며, 이를 증명하기 위하여 아래에 서명합니다.<b>{today}</b></Dated>
              <Pad>
                <canvas ref={canvas} onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} aria-label="서명란" />
                {!signed && <p>이곳에 서명하여 주십시오</p>}
              </Pad>
              <PadFoot>
                <span>대표자 서명</span>
                <button type="button" onClick={clear}>다시 서명</button>
              </PadFoot>
            </Card>

            {error && <ErrorText>{error}</ErrorText>}
            <Submit type="submit" disabled={state === 'sending'}>{state === 'sending' ? '제출하는 중입니다' : '동의서 제출'}</Submit>
          </form>
        )}
        {!sheet && error && <ErrorText>{error}</ErrorText>}
      </Inner>
      <Footer />
    </Wrap>
  );
}
