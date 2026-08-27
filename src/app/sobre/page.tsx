export default function SobrePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-r from-blue-600 to-cyan-500 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-4xl font-bold mb-4">Sobre a Clínica Saúde+</h1>
          <p className="text-lg text-blue-100">
            Conheça nossa história, missão e valores
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-3xl shadow-xl p-8 space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">🏥 Nossa História</h2>
            <p className="text-gray-600 leading-relaxed">
              A Clínica Saúde+ nasceu com o propósito de oferecer atendimento médico de excelência com um olhar humano e acolhedor. Fundada em 2020 por um grupo de médicos apaixonados pela medicina, nossa clínica cresceu e hoje conta com uma equipe multidisciplinar altamente qualificada.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">🎯 Nossa Missão</h2>
            <p className="text-gray-600 leading-relaxed">
              Proporcionar cuidado integral à saúde, com tecnologia de ponta e atendimento humanizado, garantindo bem-estar e qualidade de vida para nossos pacientes.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">💎 Nossos Valores</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded-xl text-center">
                <span className="text-3xl block mb-2">❤️</span>
                <h3 className="font-bold text-gray-800">Humanização</h3>
                <p className="text-sm text-gray-600">Atendimento com empatia e respeito</p>
              </div>
              <div className="bg-green-50 p-4 rounded-xl text-center">
                <span className="text-3xl block mb-2">🔬</span>
                <h3 className="font-bold text-gray-800">Excelência</h3>
                <p className="text-sm text-gray-600">Tecnologia e conhecimento</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-xl text-center">
                <span className="text-3xl block mb-2">🤝</span>
                <h3 className="font-bold text-gray-800">Confiança</h3>
                <p className="text-sm text-gray-600">Transparência e ética</p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">📊 Números que importam</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-blue-600">50+</p>
                <p className="text-sm text-gray-600">Médicos</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-green-600">15+</p>
                <p className="text-sm text-gray-600">Especialidades</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-purple-600">10k+</p>
                <p className="text-sm text-gray-600">Pacientes</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-xl">
                <p className="text-2xl font-bold text-orange-600">98%</p>
                <p className="text-sm text-gray-600">Satisfação</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}