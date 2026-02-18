import { IsNotEmpty, IsString, MinLength, Matches, IsEmail, minLength } from 'class-validator';

export class RegisterDto {
  @IsNotEmpty()
  @IsString({ message: "Name must be a string!"})
  @MinLength(2, { message: "Name must be at least 2 characters long!"})
  name: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(4, { message: "Username must be at least 4 characters long!"})
  username: string;

  @IsNotEmpty()
  @IsEmail({}, { message: "Email must be valid!"})
  email: string;

  @IsNotEmpty()
  @IsString({ message: "Password must be a string!"} )
  @MinLength(8, { message: "Password must be at least 8 characters long!"})
  @Matches(/(?=.*[@$!%*?&.])/,
    { message: 'Password must contain at least one special character (@, $, !, %, *, ?, &, .)' }
  )
  password: string;
}
