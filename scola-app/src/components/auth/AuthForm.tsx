'use client';

import styled from 'styled-components';
import Link from 'next/link';

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

export const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.dark};
  input {
    width: 100%;
    padding: 12px 14px;
    border: 1.5px solid ${({ theme }) => theme.colors.gray200};
    border-radius: 12px;
    font-size: 16px;
    font-weight: 400;
    outline: none;
    &:focus { border-color: ${({ theme }) => theme.colors.primary}; }
  }
`;

export const Submit = styled.button`
  height: 50px;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  font-size: 15px;
  font-weight: 700;
  &:disabled { opacity: 0.6; }
`;

export const Notice = styled.p<{ $error?: boolean }>`
  padding: 12px 14px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.6;
  background: ${({ $error, theme }) => ($error ? theme.colors.dangerLight : theme.colors.successLight)};
  color: ${({ $error, theme }) => ($error ? theme.colors.danger : '#15803D')};
`;

export const Foot = styled.p`
  margin-top: 6px;
  text-align: center;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.gray500};
`;

export const TextLink = styled(Link)`
  color: ${({ theme }) => theme.colors.primary};
  font-weight: 700;
`;
