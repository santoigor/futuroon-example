---
to: src/modules/<%= h.changeCase.lower(module) %>/core/application/<%= h.changeCase.param(name) %>.service.spec.ts
---
import { <%= h.changeCase.pascal(name) %>Service } from './<%= h.changeCase.param(name) %>.service';

describe('<%= h.changeCase.pascal(name) %>Service', () => {
  let service: <%= h.changeCase.pascal(name) %>Service;

  const fakeRepo = {};

  beforeEach(() => {
    jest.clearAllMocks();
    service = new <%= h.changeCase.pascal(name) %>Service(fakeRepo as any);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
