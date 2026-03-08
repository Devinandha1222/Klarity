import axios from 'axios';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';

interface Webhook {
  id: string;
  userId: string;
  url: string;
  events: string[];
  secret?: string;
  createdAt: Date;
}

interface WebhookEvent {
  event: string;
  data: any;
  timestamp: Date;
}

class WebhookManager {
  private webhooks: Map<string, Webhook[]> = new Map();
  private eventQueue: WebhookEvent[] = [];
  
  async register(userId: string, url: string, events: string[], secret?: string): Promise<Webhook> {
    const webhook: Webhook = {
      id: uuidv4(),
      userId,
      url,
      events,
      secret,
      createdAt: new Date(),
    };
    
    const userWebhooks = this.webhooks.get(userId) || [];
    userWebhooks.push(webhook);
    this.webhooks.set(userId, userWebhooks);
    
    return webhook;
  }
  
  async list(userId: string): Promise<Webhook[]> {
    return this.webhooks.get(userId) || [];
  }
  
  async delete(userId: string, webhookId: string): Promise<void> {
    const userWebhooks = this.webhooks.get(userId) || [];
    const filtered = userWebhooks.filter(w => w.id !== webhookId);
    this.webhooks.set(userId, filtered);
  }
  
  async trigger(userId: string, event: string, data: any): Promise<void> {
    const userWebhooks = this.webhooks.get(userId) || [];
    const matchingWebhooks = userWebhooks.filter(w => w.events.includes(event));
    
    const webhookEvent: WebhookEvent = {
      event,
      data,
      timestamp: new Date(),
    };
    
    // Send to all matching webhooks
    await Promise.allSettled(
      matchingWebhooks.map(webhook => this.sendWebhook(webhook, webhookEvent))
    );
  }
  
  private async sendWebhook(webhook: Webhook, event: WebhookEvent): Promise<void> {
    const payload = {
      id: uuidv4(),
      event: event.event,
      data: event.data,
      timestamp: event.timestamp.toISOString(),
    };
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'User-Agent': 'Klarity-Webhook/1.0',
    };
    
    // Add signature if secret is provided
    if (webhook.secret) {
      const signature = this.generateSignature(payload, webhook.secret);
      headers['X-Klarity-Signature'] = signature;
    }
    
    try {
      await axios.post(webhook.url, payload, {
        headers,
        timeout: 10000,
        maxRedirects: 0,
      });
    } catch (error) {
      console.error(`Failed to send webhook to ${webhook.url}:`, error);
      // In production, implement retry logic with exponential backoff
    }
  }
  
  private generateSignature(payload: any, secret: string): string {
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(JSON.stringify(payload));
    return hmac.digest('hex');
  }
}

export const webhookManager = new WebhookManager();
