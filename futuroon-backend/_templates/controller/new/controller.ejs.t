---
to: src/modules/<%= h.changeCase.lower(module) %>/api/<%= h.changeCase.param(name) %>.controller.ts
---
import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('<%= h.changeCase.pascal(module) %>')
@Controller('<%= h.changeCase.lower(module) %>')
export class <%= h.changeCase.pascal(name) %>Controller {
  constructor() {}
}
