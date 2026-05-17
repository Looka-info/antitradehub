import CategoryForm from "./CategoryForm";

export default function NewCategoryPage() {
  return (
    <div className="animate-fadeIn">
      <div className="mb-16">
        <h1 className="text-5xl font-black uppercase tracking-tighter text-white mb-2 leading-none">Initialize <span className="text-gradient-accent">Sector</span></h1>
        <p className="text-zinc-500 font-bold text-sm tracking-[0.2em] uppercase">Category Creation Protocol</p>
      </div>
      <CategoryForm />
    </div>
  );
}
