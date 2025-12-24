import { JwtHelper } from '@app/common';

import { Injectable } from '@nestjs/common';

@Injectable()
export class AuthService {
  constructor(private readonly jwtHelper: JwtHelper) {}
}
