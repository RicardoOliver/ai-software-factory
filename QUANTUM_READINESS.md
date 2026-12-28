# Criptoagilidade e preparação pós-quântica

Estado inicial: JWT de referência com segredo simétrico, bcrypt para senhas e HMAC opcional no exportador. Terminação TLS, cadeia de certificados e assinatura de releases do ambiente consumidor não foram verificadas. Não há implementação pós-quântica no projeto.

| Referência normativa | Aplicação candidata | Condição de ensaio |
|---|---|---|
| [NIST FIPS 203 · ML-KEM](https://doi.org/10.6028/NIST.FIPS.203) | Estabelecimento de chave em transporte com perfil padronizado | Biblioteca e pares compatíveis, teste de negociação e custo de handshake. |
| [NIST FIPS 204 · ML-DSA](https://doi.org/10.6028/NIST.FIPS.204) | Assinatura de artefatos e proveniência | Validar suporte do verificador, armazenamento de chaves e tamanho do pacote. |
| [NIST FIPS 205 · SLH-DSA](https://doi.org/10.6028/NIST.FIPS.205) | Alternativa de assinatura baseada em hash para distribuição de baixa frequência | Medir tamanho, tempo de assinatura e interoperabilidade de verificadores. |

Não trocar HMAC, hash de senha ou JWT diretamente por um mecanismo de encapsulamento de chaves. O inventário deve incluir algoritmo, uso, biblioteca, versão, dono, validade, sensibilidade, prazo de sigilo e dependências externas.

1. Priorizar fluxos com dados de sigilo prolongado e cadeias de assinatura duradouras.
2. Separar interfaces de assinatura, verificação e transporte. Definir política de algoritmos autorizados no servidor, com versão de chave e revogação.
3. Ensaiar bibliotecas mantidas com vetores oficiais de conformidade e dois pares interoperáveis em laboratório. Avaliar HSM, latência, memória, tamanho e recuperação.
4. Autorizar piloto somente após revisão independente. Reverter para configuração previamente aprovada ou interromper. Impedir downgrade silencioso.

Sem algoritmo próprio, promessa de invulnerabilidade ou calendário de adoção presumido.
