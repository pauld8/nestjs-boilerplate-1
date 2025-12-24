import { IsPhoneNumber, IsString, Length, IsNotEmpty } from 'class-validator';

export class VerifyCodeDto {
  @IsPhoneNumber()
  @IsNotEmpty()
  phoneNumber: string;

  @IsString()
  @IsNotEmpty()
  @Length(4, 10)
  code: string;
}
