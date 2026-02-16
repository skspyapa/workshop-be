import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Exclude, Transform } from 'class-transformer';

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  MODERATOR = 'moderator',
}

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Transform(({ value }) => value.toString())
  _id: string;

  @Prop({ required: true, unique: true, lowercase: true })
  email: string;

  @Prop({ required: true, unique: true })
  username: string;

  @Prop({ required: true })
  @Exclude()
  password: string;

  @Prop({ type: String, enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  createdAt?: Date;

  @Prop()
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Add index for better query performance
UserSchema.index({ email: 1 });
UserSchema.index({ username: 1 });

// Virtual for id
UserSchema.virtual('id').get(function () {
  return this._id.toString();
});

// Ensure virtuals are serialized
// Ensure virtuals are serialized
UserSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    // Create a new object to avoid TypeScript errors
    const sanitized: any = {
      id: ret._id.toString(),
      email: ret.email,
      username: ret.username,
      role: ret.role,
      isActive: ret.isActive,
      createdAt: ret.createdAt,
      updatedAt: ret.updatedAt,
    };
    return sanitized;
  },
});