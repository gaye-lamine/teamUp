import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../auth/entities/user.entity';

@Entity('events')
export class Event {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Étape 1 - Informations
  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column('simple-array', { nullable: true })
  tags: string[];

  // Étape 2 - Date et lieu
  @Column()
  startDate: Date;

  @Column()
  endDate: Date;

  @Column()
  address: string;

  @Column()
  city: string;

  @Column('decimal', { precision: 10, scale: 8, nullable: true })
  latitude: number;

  @Column('decimal', { precision: 11, scale: 8, nullable: true })
  longitude: number;

  // Étape 3 - Règles
  @Column()
  maxCapacity: number;

  @Column({ nullable: true })
  minAge: number;

  @Column({ nullable: true })
  maxAge: number;

  @Column({ nullable: true })
  dressCode: string;

  @Column({ nullable: true })
  materialTobring: string;

  @Column({ default: true })
  isPublic: boolean;

  @Column({ default: false })
  requiresApproval: boolean;

  @Column({ default: false })
  isOfficial: boolean;

  // Métadonnées
  @Column({ default: 0 })
  participantCount: number;

  @Column({ default: 0 })
  viewCount: number;

  @Column({ default: true })
  isActive: boolean;

  // Relations
  @Column()
  organizerId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'organizerId' })
  organizer: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}