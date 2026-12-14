import CompetencyTree from '../../features/matrix/CompetencyTree';

export default function MatrixPage({ stack, blocks }) {
  return (
    <div className="space-y-16">
      <h1 className="max-w-[360px] font-[Manrope] text-[24px] font-bold leading-[1.2] text-[#191A1C]">
        Матрица компетенций: {stack}
      </h1>
      <CompetencyTree blocks={blocks} />
    </div>
  );
}
