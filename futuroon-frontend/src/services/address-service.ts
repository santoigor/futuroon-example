export const addressService = {
  async getAddressByCEP(cep: string): Promise<AddressData> {
    const cleanCep = cep.replace(/\D/g, "");

    if (cleanCep.length !== 8) {
      throw new Error("CEP inválido. Digite 8 dígitos.");
    }

    const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Erro ao buscar CEP");
    }

    const data: ViaCEPResponse = await response.json();

    if (data.erro) {
      throw new Error("CEP não encontrado");
    }

    return {
      street: data.logradouro,
      neighborhood: data.bairro,
      city: data.localidade,
      state: data.uf,
    };
  },
};
