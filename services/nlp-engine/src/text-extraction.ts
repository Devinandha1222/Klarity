import { PolicyAnalysisRequest } from '@klarity/types';
import * as cheerio from 'cheerio';
import axios from 'axios';

export async function extractText(request: PolicyAnalysisRequest): Promise<string> {
  // If text is provided directly, use it
  if (request.policyText) {
    return normalizeText(request.policyText);
  }
  
  // Otherwise fetch from URL
  const response = await axios.get(request.policyUrl, {
    timeout: 10000,
    headers: {
      'User-Agent': 'Klarity Privacy Analyzer/1.0',
    },
  });
  
  const content = response.data;
  
  switch (request.format) {
    case 'html':
      return extractFromHtml(content);
    case 'pdf':
      return extractFromPdf(content);
    case 'text':
      return normalizeText(content);
    default:
      throw new Error(`Unsupported format: ${request.format}`);
  }
}

function extractFromHtml(html: string): string {
  const $ = cheerio.load(html);
  
  // Remove script and style elements
  $('script, style, nav, header, footer').remove();
  
  // Extract text content
  const text = $('body').text();
  
  return normalizeText(text);
}

function extractFromPdf(pdfContent: string): string {
  // Simplified PDF extraction - in production, use pdf-parse or similar
  // For now, assume PDF is already converted to text
  return normalizeText(pdfContent);
}

function normalizeText(text: string): string {
  return text
    .replace(/\s+/g, ' ') // Normalize whitespace
    .replace(/\n+/g, '\n') // Normalize newlines
    .trim();
}
