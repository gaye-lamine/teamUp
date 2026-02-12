import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

interface EmailTemplate {
  to: string;
  subject: string;
  html: string;
  attachments?: Array<{
    filename: string;
    content: string;
  }>;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private resend: Resend;
  private readonly fromEmail: string;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');
    this.fromEmail = this.configService.get<string>('FROM_EMAIL') || 'noreply@teamup.com';

    this.logger.log(`Email service initializing...`);
    this.logger.log(`API Key present: ${apiKey ? 'Yes' : 'No'}`);
    this.logger.log(`From email: ${this.fromEmail}`);

    if (apiKey) {
      this.resend = new Resend(apiKey);
      this.logger.log('Resend client initialized successfully');
    } else {
      this.logger.warn('RESEND_API_KEY not configured - emails will be logged only');
    }
  }

  async sendAccountConfirmation(email: string, firstName: string): Promise<void> {
    const template = this.getAccountConfirmationTemplate(firstName);
    await this.sendEmail({
      to: email,
      subject: template.subject,
      html: template.html,
    });
  }

  async sendEventCreated(email: string, firstName: string, eventTitle: string, eventId: string): Promise<void> {
    const template = this.getEventCreatedTemplate(firstName, eventTitle, eventId);
    await this.sendEmail({
      to: email,
      subject: template.subject,
      html: template.html,
    });
  }

  async sendEventJoined(email: string, firstName: string, eventTitle: string, eventDate: Date, eventAddress: string): Promise<void> {
    const icsContent = this.generateICSFile(eventTitle, eventDate, eventAddress);
    const template = this.getEventJoinedTemplate(firstName, eventTitle, eventDate, eventAddress);

    await this.sendEmail({
      to: email,
      subject: template.subject,
      html: template.html,
      attachments: [{
        filename: 'event.ics',
        content: icsContent,
      }],
    });
  }

  async sendEventLeft(email: string, firstName: string, eventTitle: string): Promise<void> {
    const template = this.getEventLeftTemplate(firstName, eventTitle);
    await this.sendEmail({
      to: email,
      subject: template.subject,
      html: template.html,
    });
  }

  async sendEventReminder24h(email: string, firstName: string, eventTitle: string, eventDate: Date, eventAddress: string): Promise<void> {
    const template = this.getEventReminder24hTemplate(firstName, eventTitle, eventDate, eventAddress);
    await this.sendEmail({
      to: email,
      subject: template.subject,
      html: template.html,
    });
  }

  async sendEventReminder2h(email: string, firstName: string, eventTitle: string, eventDate: Date, eventAddress: string): Promise<void> {
    const template = this.getEventReminder2hTemplate(firstName, eventTitle, eventDate, eventAddress);
    await this.sendEmail({
      to: email,
      subject: template.subject,
      html: template.html,
    });
  }

  async sendEventCancelled(email: string, firstName: string, eventTitle: string, reason?: string): Promise<void> {
    const template = this.getEventCancelledTemplate(firstName, eventTitle, reason);
    await this.sendEmail({
      to: email,
      subject: template.subject,
      html: template.html,
    });
  }

  async sendEventModified(email: string, firstName: string, eventTitle: string, changes: string[]): Promise<void> {
    const template = this.getEventModifiedTemplate(firstName, eventTitle, changes);
    await this.sendEmail({
      to: email,
      subject: template.subject,
      html: template.html,
    });
  }

  async sendPasswordReset(email: string, firstName: string, resetToken: string): Promise<void> {
    const template = this.getPasswordResetTemplate(firstName, resetToken);
    await this.sendEmail({
      to: email,
      subject: template.subject,
      html: template.html,
    });
  }

  private async sendEmail(emailData: EmailTemplate): Promise<void> {
    try {
      if (!this.resend) {
        this.logger.log(`[EMAIL SIMULATION] To: ${emailData.to}, Subject: ${emailData.subject}`);
        return;
      }

      this.logger.log(`Attempting to send email via Resend to: ${emailData.to}`);
      this.logger.log(`From: ${this.fromEmail}`);

      const result = await this.resend.emails.send({
        from: this.fromEmail,
        to: emailData.to,
        subject: emailData.subject,
        html: emailData.html,
        attachments: emailData.attachments,
      });

      this.logger.log(`Resend response:`, JSON.stringify(result, null, 2));
      this.logger.log(`Email sent successfully to ${emailData.to}, ID: ${result.data?.id}`);
    } catch (error) {
      this.logger.error(`Failed to send email to ${emailData.to}: ${error.message}`);
      this.logger.error(`Error details:`, error);
      throw error;
    }
  }

  private getAccountConfirmationTemplate(firstName: string) {
    return {
      subject: '🎉 Bienvenue sur TeamUp !',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #4F46E5;">Bienvenue sur TeamUp, ${firstName} !</h1>
          <p>Votre compte a été créé avec succès. Vous pouvez maintenant :</p>
          <ul>
            <li>Découvrir des événements près de chez vous</li>
            <li>Créer vos propres événements</li>
            <li>Rencontrer de nouvelles personnes</li>
          </ul>
          <p>Commencez dès maintenant à explorer les événements dans votre ville !</p>
          <p style="color: #6B7280; font-size: 14px;">L'équipe TeamUp</p>
        </div>
      `,
    };
  }

  private getEventCreatedTemplate(firstName: string, eventTitle: string, eventId: string) {
    return {
      subject: '✅ Votre événement a été publié !',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #10B981;">Événement publié avec succès !</h1>
          <p>Bonjour ${firstName},</p>
          <p>Votre événement <strong>"${eventTitle}"</strong> a été publié et est maintenant visible par tous les utilisateurs.</p>
          <p>Les participants peuvent maintenant s'inscrire. Vous recevrez une notification à chaque nouvelle inscription.</p>
          <p>Vous pouvez modifier votre événement à tout moment depuis votre profil.</p>
          <p style="color: #6B7280; font-size: 14px;">L'équipe TeamUp</p>
        </div>
      `,
    };
  }

  private getEventJoinedTemplate(firstName: string, eventTitle: string, eventDate: Date, eventAddress: string) {
    const formattedDate = eventDate.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    return {
      subject: '🎉 Inscription confirmée !',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #10B981;">Inscription confirmée !</h1>
          <p>Bonjour ${firstName},</p>
          <p>Votre inscription à l'événement <strong>"${eventTitle}"</strong> a été confirmée.</p>
          <div style="background: #F3F4F6; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p><strong>📅 Date :</strong> ${formattedDate}</p>
            <p><strong>📍 Lieu :</strong> ${eventAddress}</p>
          </div>
          <p>Un fichier calendrier (.ics) est joint à cet email pour ajouter l'événement à votre agenda.</p>
          <p>Nous vous enverrons des rappels avant l'événement.</p>
          <p style="color: #6B7280; font-size: 14px;">L'équipe TeamUp</p>
        </div>
      `,
    };
  }

  private getEventLeftTemplate(firstName: string, eventTitle: string) {
    return {
      subject: '👋 Désinscription confirmée',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #6B7280;">Désinscription confirmée</h1>
          <p>Bonjour ${firstName},</p>
          <p>Votre désinscription de l'événement <strong>"${eventTitle}"</strong> a été prise en compte.</p>
          <p>Vous ne recevrez plus de notifications concernant cet événement.</p>
          <p>N'hésitez pas à découvrir d'autres événements qui pourraient vous intéresser !</p>
          <p style="color: #6B7280; font-size: 14px;">L'équipe TeamUp</p>
        </div>
      `,
    };
  }

  private getEventReminder24hTemplate(firstName: string, eventTitle: string, eventDate: Date, eventAddress: string) {
    const formattedDate = eventDate.toLocaleDateString('fr-FR', {
      weekday: 'long',
      hour: '2-digit',
      minute: '2-digit',
    });

    return {
      subject: '⏰ Rappel : Votre événement a lieu demain !',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #F59E0B;">Rappel : Événement demain !</h1>
          <p>Bonjour ${firstName},</p>
          <p>N'oubliez pas ! L'événement <strong>"${eventTitle}"</strong> auquel vous participez a lieu demain.</p>
          <div style="background: #FEF3C7; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p><strong>📅 Quand :</strong> ${formattedDate}</p>
            <p><strong>📍 Où :</strong> ${eventAddress}</p>
          </div>
          <p>Préparez-vous et à bientôt !</p>
          <p style="color: #6B7280; font-size: 14px;">L'équipe TeamUp</p>
        </div>
      `,
    };
  }

  private getEventReminder2hTemplate(firstName: string, eventTitle: string, eventDate: Date, eventAddress: string) {
    const formattedTime = eventDate.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    return {
      subject: '🚀 C\'est bientôt ! Événement dans 2h',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #EF4444;">C'est bientôt !</h1>
          <p>Bonjour ${firstName},</p>
          <p>L'événement <strong>"${eventTitle}"</strong> commence dans 2 heures (${formattedTime}).</p>
          <div style="background: #FEE2E2; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p><strong>📍 Rendez-vous :</strong> ${eventAddress}</p>
            <p><strong>⏰ Heure :</strong> ${formattedTime}</p>
          </div>
          <p>Il est temps de vous préparer ! À tout de suite 🎉</p>
          <p style="color: #6B7280; font-size: 14px;">L'équipe TeamUp</p>
        </div>
      `,
    };
  }

  private getEventCancelledTemplate(firstName: string, eventTitle: string, reason?: string) {
    return {
      subject: '❌ Événement annulé',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #EF4444;">Événement annulé</h1>
          <p>Bonjour ${firstName},</p>
          <p>Nous sommes désolés de vous informer que l'événement <strong>"${eventTitle}"</strong> a été annulé.</p>
          ${reason ? `<p><strong>Raison :</strong> ${reason}</p>` : ''}
          <p>Nous vous invitons à découvrir d'autres événements qui pourraient vous intéresser.</p>
          <p style="color: #6B7280; font-size: 14px;">L'équipe TeamUp</p>
        </div>
      `,
    };
  }

  private getEventModifiedTemplate(firstName: string, eventTitle: string, changes: string[]) {
    return {
      subject: '📝 Événement modifié',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #F59E0B;">Événement modifié</h1>
          <p>Bonjour ${firstName},</p>
          <p>L'événement <strong>"${eventTitle}"</strong> auquel vous participez a été modifié.</p>
          <div style="background: #FEF3C7; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p><strong>Modifications :</strong></p>
            <ul>
              ${changes.map(change => `<li>${change}</li>`).join('')}
            </ul>
          </div>
          <p>Consultez la page de l'événement pour voir tous les détails mis à jour.</p>
          <p style="color: #6B7280; font-size: 14px;">L'équipe TeamUp</p>
        </div>
      `,
    };
  }

  private getPasswordResetTemplate(firstName: string, resetToken: string) {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://72.60.213.116/admin';
    // Assuming the frontend route is /reset-password
    const resetLink = `${frontendUrl}/reset-password?token=${resetToken}`;

    return {
      subject: '🔒 Réinitialisation de votre mot de passe',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #4F46E5;">Réinitialisation de mot de passe</h1>
          <p>Bonjour ${firstName},</p>
          <p>Vous avez demandé la réinitialisation de votre mot de passe TeamUp.</p>
          <p>Cliquez sur le bouton ci-dessous pour définir un nouveau mot de passe :</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetLink}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Réinitialiser mon mot de passe</a>
          </div>
          <p>Ou copiez ce lien dans votre navigateur :</p>
          <p><a href="${resetLink}">${resetLink}</a></p>
          <p>Ce lien est valide pendant 1 heure.</p>
          <p>Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email.</p>
          <p style="color: #6B7280; font-size: 14px;">L'équipe TeamUp</p>
        </div>
      `,
    };
  }

  private generateICSFile(title: string, date: Date, location: string): string {
    const startDate = date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const endDate = new Date(date.getTime() + 2 * 60 * 60 * 1000).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//TeamUp//TeamUp Event//FR
BEGIN:VEVENT
UID:${Date.now()}@teamup.com
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART:${startDate}
DTEND:${endDate}
SUMMARY:${title}
LOCATION:${location}
DESCRIPTION:Événement TeamUp - ${title}
END:VEVENT
END:VCALENDAR`;
  }
}