UPDATE "profiles"
SET "bio" = 'Graduando em Ciência da Computação na UFMA (6º período), com experiência em projetos acadêmicos de desenvolvimento web e análise de dados. Desenvolvi um painel de indicadores para um projeto de extensão e participei como monitor voluntário em oficinas de programação. Busco estágio para contribuir com produtos digitais acessíveis e continuar aprendendo em equipe.'
WHERE "id" = 'p1';
--> statement-breakpoint
INSERT INTO "opportunities" ("id","title","institution","recruiter","modality","area","location","deadline","slots","compensation","description","requirements","status") VALUES
('o7','Iniciação Científica em Dados Abertos do Maranhão','Laboratório de Sistemas Distribuídos - UFMA','Prof. Carlos Lima','IC','Ciência de Dados','Campus do Bacanga - híbrido','2026-12-10',2,'Bolsa PIBIC de R$ 700/mês','Pesquisa sobre integração, qualidade e visualização de dados públicos do Maranhão. A pessoa bolsista ajudará a documentar bases, criar rotinas reprodutíveis e apresentar resultados no seminário de iniciação científica.','A partir do 4º período; Python ou R; interesse em pesquisa e disponibilidade de 20 horas semanais.','aberta'),
('o8','Extensão: Tecnologia e Cidadania nas Comunidades','Pró-Reitoria de Extensão - UFMA','Joana Pires','Extensão','Inclusão Digital','São Luís - MA (presencial)','2026-11-28',5,'Bolsa extensão de R$ 600/mês','Oficinas de tecnologia e cidadania digital em escolas e organizações comunitárias. As atividades incluem planejamento de encontros, produção de materiais acessíveis e avaliação participativa.','Boa comunicação, disponibilidade às sextas-feiras e interesse em trabalho comunitário.','pendente'),
('o9','Bolsa de Apoio em Laboratório de Química','Centro de Ciências Exatas e Tecnologia - UFMA','Setor de Laboratórios CCET','Bolsa','Química','Campus do Bacanga - presencial','2026-10-15',1,'R$ 550/mês','Apoio à organização de reagentes, preparação de materiais didáticos e registro de atividades laboratoriais. Inscrições encerradas para demonstração do fluxo administrativo.','Matrícula ativa em curso do CCET e disponibilidade de 12 horas semanais.','encerrada'),
('o10','Estágio em Desenvolvimento de Sistemas','Norte Tecnologia e Serviços','Ana Souza','Estágio','Engenharia de Software','São Luís - MA (híbrido)','2026-12-05',2,'R$ 1.400/mês + auxílio-transporte','Atuação com desenvolvimento de aplicações internas, revisão de código e automação de tarefas. A equipe trabalha em ciclos curtos com acompanhamento de uma pessoa mentora.','Conhecimentos básicos de JavaScript ou TypeScript, Git e disponibilidade de 25 horas semanais.','aberta');
--> statement-breakpoint
INSERT INTO "opportunity_stages" ("id","opportunity_id","position","name") VALUES
('s7-0','o7',0,'Análise Curricular'),('s7-1','o7',1,'Entrevista com a orientação'),('s7-2','o7',2,'Plano de pesquisa'),('s7-3','o7',3,'Resultado'),
('s8-0','o8',0,'Análise da proposta'),('s8-1','o8',1,'Entrevista'),('s8-2','o8',2,'Resultado'),
('s9-0','o9',0,'Análise documental'),('s9-1','o9',1,'Resultado'),
('s10-0','o10',0,'Análise Curricular'),('s10-1','o10',1,'Entrevista Técnica'),('s10-2','o10',2,'Desafio prático'),('s10-3','o10',3,'Resultado');
--> statement-breakpoint
INSERT INTO "applications" ("id","opportunity_id","candidate_name","candidate_email","course","status","stage_index") VALUES
('a10','o7','Lucas Ferreira','lucas.ferreira@discente.ufma.br','Ciência da Computação','em_analise',0),
('a11','o7','Beatriz Monteiro','beatriz.monteiro@discente.ufma.br','Sistemas de Informação','em_analise',0),
('a12','o7','Camila Santos','camila.santos@discente.ufma.br','Ciência da Computação','em_entrevista',1),
('a13','o7','Pedro Henrique Alves','pedro.alves@discente.ufma.br','Ciência da Computação','aprovado',3),
('a14','o7','Mariana Lopes','mariana.lopes@discente.ufma.br','Estatística','reprovado',0),
('a15','o10','Lucas Ferreira','lucas.ferreira@discente.ufma.br','Ciência da Computação','em_analise',0),
('a16','o10','Rafael Gomes','rafael.gomes@discente.ufma.br','Engenharia da Computação','em_analise',0),
('a17','o10','Juliana Rocha','juliana.rocha@discente.ufma.br','Sistemas de Informação','em_entrevista',1),
('a18','o10','Mariana Lopes','mariana.lopes@discente.ufma.br','Estatística','reprovado',0);
--> statement-breakpoint
INSERT INTO "profiles" ("id","name","email","role","status","organization","sector","course","phone","bio","skills") VALUES
('p9','Joana Pires','joana.pires@ufma.br','recrutador','ativo','Pró-Reitoria de Extensão - UFMA','Setor UFMA','','(98) 3272-8700','Coordena projetos de extensão com foco em inclusão digital, formação cidadã e parcerias com escolas públicas.','Gestão de projetos, educação, extensão universitária'),
('p10','Mariana Reis','mariana.reis@ligarobotica.ufma.br','recrutador','ativo','Liga Acadêmica de Robótica','Liga Acadêmica','','(98) 99999-3333','Coordena atividades da Liga Acadêmica de Robótica e acompanha projetos de prototipagem e competições estudantis.','Robótica, C++, Arduino, liderança estudantil'),
('p11','Ana Souza','ana.souza@nortetecnologia.com.br','recrutador','ativo','Norte Tecnologia e Serviços','Empresa','','(98) 3222-1450','Recrutadora de uma empresa maranhense de tecnologia. Atua na seleção e no acompanhamento de pessoas estagiárias.','Recrutamento, tecnologia, desenvolvimento de equipes'),
('p12','João Victor Costa','joao.costa@discente.ufma.br','aluno','ativo','','','Engenharia de Computação','(98) 99111-2424','Estudante do 5º período. Participou de projeto de extensão para introdução à robótica em escolas e desenvolveu protótipos com Arduino.','C++, Arduino, eletrônica, trabalho em equipe'),
('p13','Isabela Nunes','isabela.nunes@discente.ufma.br','aluno','ativo','','','Ciências Biológicas','(98) 99222-3535','Graduanda com experiência em iniciação científica voluntária sobre biodiversidade costeira e organização de dados de campo.','Excel, estatística básica, pesquisa, escrita científica'),
('p14','Conta de demonstração aguardando revisão','conta.pendente@discente.ufma.br','aluno','pendente','','','Administração','(98) 99333-4646','Perfil de demonstração para testar a gestão administrativa de cadastros pendentes.','Organização, comunicação'),
('p15','Renato Carvalho','renato.carvalho@ufma.br','recrutador','ativo','Departamento de Matemática - UFMA','Professor','','(98) 3272-8300','Professor responsável por atividades de monitoria e orientação acadêmica no curso de Matemática.','Cálculo, docência, orientação acadêmica');
--> statement-breakpoint
INSERT INTO "followed_organizations" ("id","name","kind","sector") VALUES
('f5','Norte Tecnologia e Serviços','Empresa','Engenharia de Software'),
('f6','Joana Pires','Professor','Extensão Universitária'),
('f7','Departamento de Matemática - UFMA','Setor UFMA','Ensino e monitoria');
