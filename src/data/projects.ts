import type { ImageMetadata } from "astro";
import A1 from "../assets/a1.png";
import A2 from "../assets/a2.png";

export interface Project {
	name: string;
	image: ImageMetadata;
	imageAlt: string;
	description: string;
	tech: string[];
}

export const projects: Project[] = [
	{
		name: "Course-Schedule-App",
		image: A1,
		imageAlt: "Tampilan aplikasi jadwal kuliah",
		description: "Aplikasi jadwal kuliah dengan filter matkul dan deteksi konflik jadwal.",
		tech: ["Next.js", "Axum"],
	},
	{
		name: "Task Tracker",
		image: A2,
		imageAlt: "Tampilan daftar tugas",
		description: "Pencatat tugas harian dengan status, prioritas, dan ringkasan mingguan.",
		tech: ["Astro", "TypeScript"],
	},
	{
		name: "Weather Dashboard",
		image: A2,
		imageAlt: "Tampilan prakiraan cuaca",
		description: "Dashboard cuaca dengan grafik suhu dan prakiraan tujuh hari.",
		tech: ["React", "Tailwind CSS"],
	},
	{
		name: "Notes API",
		image: A2,
		imageAlt: "Tampilan daftar catatan",
		description: "REST API catatan dengan pencarian dan penyimpanan lokal.",
		tech: ["Axum", "SQLite"],
	},
	{
		name: "Expense Tracker",
		image: A2,
		imageAlt: "Tampilan ringkasan pengeluaran",
		description: "Pencatat pengeluaran bulanan dengan kategori dan grafik ringkasan.",
		tech: ["Next.js", "PostgreSQL"],
	},
];
