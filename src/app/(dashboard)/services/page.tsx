"use client";

import React, { useState, useEffect } from "react";
import {
  Layers,
  Plus,
  Edit2,
  Trash2,
  Sparkles,
  CheckCircle,
  Eye,
  EyeOff,
  Code,
  Server,
  Cloud,
  Palette,
  Brain,
  Search,
  Loader2,
  Save,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Switch } from "@/components/ui/Switch";
import { Modal } from "@/components/ui/Modal";
import { TagInput } from "@/components/ui/TagInput";
import { toast } from "sonner";

interface Service {
  id: string;
  slug: string;
  num: string;
  title: string;
  summary: string;
  description: string;
  capabilities: string[];
  category: string;
  featured: boolean;
  isActive: boolean;
  order: number;
}

interface TechStackItem {
  id: string;
  name: string;
  category: string;
  description: string | null;
  order: number;
  isActive: boolean;
}

export default function ServicesPage() {
  const [activeTab, setActiveTab] = useState<"services" | "tech-stack">("services");
  const [services, setServices] = useState<Service[]>([]);
  const [techStack, setTechStack] = useState<TechStackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  // Service Modal state
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [serviceForm, setServiceForm] = useState({
    title: "",
    slug: "",
    num: "01",
    summary: "",
    description: "",
    capabilities: [] as string[],
    category: "Engineering",
    featured: false,
    isActive: true,
    order: 0,
  });
  const [isSubmittingService, setIsSubmittingService] = useState(false);

  // Tech Stack Modal state
  const [isTechModalOpen, setIsTechModalOpen] = useState(false);
  const [editingTech, setEditingTech] = useState<TechStackItem | null>(null);
  const [techForm, setTechForm] = useState({
    name: "",
    category: "frontend",
    description: "",
    order: 0,
    isActive: true,
  });
  const [isSubmittingTech, setIsSubmittingTech] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [servicesRes, techRes] = await Promise.all([
        fetch("/api/services", { cache: "no-store" }),
        fetch("/api/tech-stack", { cache: "no-store" }),
      ]);
      if (servicesRes.ok) setServices(await servicesRes.json());
      if (techRes.ok) setTechStack(await techRes.json());
    } catch {
      toast.error("Failed to load services data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- SERVICE ACTIONS ---
  const handleOpenServiceModal = (service?: Service) => {
    if (service) {
      setEditingService(service);
      setServiceForm({
        title: service.title || "",
        slug: service.slug || "",
        num: service.num || "01",
        summary: service.summary || "",
        description: service.description || "",
        capabilities: Array.isArray(service.capabilities) ? [...service.capabilities] : [],
        category: service.category || "Engineering",
        featured: Boolean(service.featured),
        isActive: service.isActive !== undefined ? Boolean(service.isActive) : true,
        order: service.order || 0,
      });
    } else {
      setEditingService(null);
      setServiceForm({
        title: "",
        slug: "",
        num: `0${services.length + 1}`,
        summary: "",
        description: "",
        capabilities: ["Distributed Systems", "TypeScript", "Microservices"],
        category: "Engineering",
        featured: false,
        isActive: true,
        order: services.length + 1,
      });
    }
    setIsServiceModalOpen(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingService(true);
    try {
      const url = editingService ? `/api/services/${editingService.id}` : "/api/services";
      const method = editingService ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(serviceForm),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to save service");
      }

      toast.success(editingService ? "Service updated successfully!" : "New service published live!");
      setIsServiceModalOpen(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to save service");
    } finally {
      setIsSubmittingService(false);
    }
  };

  const handleDeleteService = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete service "${title}"?`)) return;
    try {
      const res = await fetch(`/api/services/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete service");
      toast.success("Service deleted");
      setServices((prev) => prev.filter((s) => s.id !== id));
    } catch (err: any) {
      toast.error(err.message || "Failed to delete");
    }
  };

  const handleToggleServiceActive = async (service: Service) => {
    try {
      const res = await fetch(`/api/services/${service.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !service.isActive }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      setServices((prev) =>
        prev.map((s) => (s.id === service.id ? { ...s, isActive: !s.isActive } : s))
      );
      toast.success(`Service ${!service.isActive ? "Activated" : "Deactivated"}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    }
  };

  // --- TECH STACK ACTIONS ---
  const handleOpenTechModal = (item?: TechStackItem) => {
    if (item) {
      setEditingTech(item);
      setTechForm({
        name: item.name,
        category: item.category,
        description: item.description || "",
        order: item.order,
        isActive: item.isActive,
      });
    } else {
      setEditingTech(null);
      setTechForm({
        name: "",
        category: "frontend",
        description: "",
        order: techStack.length + 1,
        isActive: true,
      });
    }
    setIsTechModalOpen(true);
  };

  const handleSaveTech = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingTech(true);
    try {
      const url = editingTech ? `/api/tech-stack/${editingTech.id}` : "/api/tech-stack";
      const method = editingTech ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(techForm),
      });

      if (!res.ok) throw new Error("Failed to save tech stack item");

      toast.success(editingTech ? "Tech item updated" : "Tech item added");
      setIsTechModalOpen(false);
      fetchData();
    } catch (err: any) {
      toast.error(err.message || "Failed to save tech item");
    } finally {
      setIsSubmittingTech(false);
    }
  };

  const handleDeleteTech = async (id: string, name: string) => {
    if (!confirm(`Delete tech item "${name}"?`)) return;
    try {
      const res = await fetch(`/api/tech-stack/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete item");
      toast.success("Tech item deleted");
      setTechStack((prev) => prev.filter((t) => t.id !== id));
    } catch (err: any) {
      toast.error(err.message || "Failed to delete");
    }
  };

  const handleTitleChange = (val: string) => {
    setServiceForm((prev) => ({
      ...prev,
      title: val,
      slug: editingService ? prev.slug : val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    }));
  };

  const filteredServices = services.filter((s) => {
    const matchesCategory = selectedCategory === "ALL" || s.category === selectedCategory;
    const matchesSearch =
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.summary && s.summary.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const filteredTechStack = techStack.filter((t) => {
    const matchesCategory = selectedCategory === "ALL" || t.category === selectedCategory.toLowerCase();
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case "frontend":
        return Code;
      case "backend":
        return Server;
      case "cloud":
      case "cloud & devops":
        return Cloud;
      case "design":
      case "product & ui/ux":
        return Palette;
      case "ai":
      case "ai & machine learning":
        return Brain;
      default:
        return Layers;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#171817]">
            Services & Tech Stack Studio
          </h1>
          <p className="text-xs sm:text-sm text-[#6B6A65] mt-1">
            Configure studio core capabilities, editorial descriptions, capability tags, and production tools.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === "services" ? (
            <button
              onClick={() => handleOpenServiceModal()}
              className="px-5 py-2.5 rounded-xl bg-[#171817] text-[#F2EFE7] hover:bg-[#F15A3B] text-[#171817] text-xs font-semibold uppercase tracking-wider font-mono flex items-center gap-2 transition-all shadow-sm hover:shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Service</span>
            </button>
          ) : (
            <button
              onClick={() => handleOpenTechModal()}
              className="px-5 py-2.5 rounded-xl bg-[#171817] text-[#F2EFE7] hover:bg-[#F15A3B] text-[#171817] text-xs font-semibold uppercase tracking-wider font-mono flex items-center gap-2 transition-all shadow-sm hover:shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Add Tech Item</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs & Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-2 border-b border-[#171817]/[0.13]">
        <div className="flex items-center gap-1.5 sm:gap-2 bg-[#EAE9E4] p-1.5 rounded-xl border border-[#171817]/[0.13] overflow-x-auto shrink-0">
          <button
            onClick={() => {
              setActiveTab("services");
              setSelectedCategory("ALL");
            }}
            className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-medium font-mono uppercase tracking-wider transition-all whitespace-nowrap shrink-0 ${
              activeTab === "services" ? "bg-[#171817] text-[#FFFFFF] font-bold shadow-sm"
                : "text-[#222322] hover:text-[#171817] hover:bg-[#EAE9E4] font-bold"
            }`}
          >
            Engineering Services ({services.length})
          </button>
          <button
            onClick={() => {
              setActiveTab("tech-stack");
              setSelectedCategory("ALL");
            }}
            className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-medium font-mono uppercase tracking-wider transition-all whitespace-nowrap shrink-0 ${
              activeTab === "tech-stack" ? "bg-[#171817] text-[#FFFFFF] font-bold shadow-sm"
                : "text-[#222322] hover:text-[#171817] hover:bg-[#EAE9E4] font-bold"
            }`}
          >
            Tech Stack Matrix ({techStack.length})
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-[#6B6A65] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${activeTab === "services" ? "services" : "technologies"}...`}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#171817]/[0.13] text-xs text-[#171817] placeholder:text-[#6B6A65] focus:border-[#F15A3B] shadow-sm"
          />
        </div>
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#D13F20]" />
          <span className="text-xs font-mono text-[#6B6A65]">Syncing with Neon DB...</span>
        </div>
      ) : activeTab === "services" ? (
        /* SERVICES VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredServices.length === 0 ? (
            <div className="col-span-2 p-12 text-center rounded-2xl bg-[#FFFFFF] border border-[#171817]/[0.13] text-xs font-mono text-[#6B6A65]">
              No services found matching current search. Click "+ Add New Service" to create one.
            </div>
          ) : (
            filteredServices.map((service) => (
              <div
                key={service.id}
                className={`p-6 rounded-2xl bg-[#FFFFFF] border transition-all duration-200 shadow-card flex flex-col justify-between group ${
                  service.isActive ? "border-[#171817]/[0.13] hover:border-[#F15A3B]" : "border-[#171817]/[0.13]/40 opacity-60"
                }`}
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-center justify-between pb-3 border-b border-[#171817]/[0.13] mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-[#D13F20]">
                        #{service.num}
                      </span>
                      <Badge variant="outline">{service.category}</Badge>
                      {service.featured && <Badge variant="gold">Featured</Badge>}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleServiceActive(service)}
                        title={service.isActive ? "Deactivate" : "Activate"}
                        className="px-2 py-0.5 rounded text-[11px] font-mono uppercase transition-colors"
                      >
                        {service.isActive ? (
                          <span className="text-emerald-400 font-semibold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> LIVE
                          </span>
                        ) : (
                          <span className="text-rose-400 font-semibold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" /> OFF
                          </span>
                        )}
                      </button>
                      <button
                        onClick={() => handleOpenServiceModal(service)}
                        className="p-1.5 rounded-lg text-[#9E9B93] hover:text-[#D13F20] hover:bg-[#EAE9E4] border border-transparent hover:border-[#171817]/[0.13] transition-colors"
                        title="Edit Service"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteService(service.id, service.title)}
                        className="p-1.5 rounded-lg text-[#9E9B93] hover:text-rose-400 hover:bg-[#EAE9E4] border border-transparent hover:border-[#171817]/[0.13] transition-colors"
                        title="Delete Service"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Title & Summary */}
                  <h3
                    onClick={() => handleOpenServiceModal(service)}
                    className="font-display text-lg font-semibold text-[#171817] group-hover:text-[#171817] transition-colors cursor-pointer"
                  >
                    {service.title}
                  </h3>
                  <p className="text-xs text-[#6B6A65] mt-1.5 line-clamp-2 leading-relaxed">
                    {service.summary}
                  </p>

                  {/* Capabilities Tags */}
                  {service.capabilities && service.capabilities.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {service.capabilities.map((cap, i) => (
                        <span
                          key={i}
                          className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-[#F7F5F0] border border-[#171817]/[0.13] text-[#171817]"
                        >
                          {cap}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-[#171817]/[0.13] flex items-center justify-between text-[11px] font-mono text-[#6B6A65]">
                  <span>Slug: /{service.slug}</span>
                  <button
                    onClick={() => handleOpenServiceModal(service)}
                    className="text-[#D13F20] hover:text-[#171817] font-medium underline flex items-center gap-1"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit Capability</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* TECH STACK VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredTechStack.length === 0 ? (
            <div className="col-span-full p-12 text-center rounded-2xl bg-[#FFFFFF] border border-[#171817]/[0.13] text-xs font-mono text-[#6B6A65]">
              No tech stack items found. Click "+ Add Tech Item" to register new tools.
            </div>
          ) : (
            filteredTechStack.map((item) => {
              const CategoryIcon = getCategoryIcon(item.category);
              return (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#171817]/[0.13] hover:border-[#F15A3B] transition-all flex flex-col justify-between shadow-card"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="p-2 rounded-lg bg-[#F7F5F0] border border-[#171817]/[0.13] text-[#D13F20]">
                        <CategoryIcon className="w-4 h-4" />
                      </div>
                      <Badge variant="outline" size="sm">
                        {item.category}
                      </Badge>
                    </div>
                    <h4
                      onClick={() => handleOpenTechModal(item)}
                      className="font-medium text-sm text-[#171817] mt-2 hover:text-[#D13F20] cursor-pointer"
                    >
                      {item.name}
                    </h4>
                    {item.description && (
                      <p className="text-xs text-[#6B6A65] mt-1">{item.description}</p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#171817]/[0.13] flex items-center justify-between">
                    <span className="text-[10px] font-mono text-[#6B6A65]">
                      Order: {item.order}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenTechModal(item)}
                        className="p-1 text-[#6B6A65] hover:text-[#D13F20] transition-colors"
                        title="Edit Item"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteTech(item.id, item.name)}
                        className="p-1 text-[#6B6A65] hover:text-rose-400 transition-colors"
                        title="Delete Item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* SERVICE MODAL */}
      <Modal
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
        title={editingService ? `Edit Service: ${editingService.title}` : "Add New Studio Service"}
        subtitle="Live dynamic capability sync to ClownBros website"
        maxWidth="2xl"
      >
        <form onSubmit={handleSaveService} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-semibold">
                Service Title *
              </label>
              <input
                type="text"
                required
                value={serviceForm.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Custom Software Engineering"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] placeholder:text-[#6B6A65] focus:border-[#F15A3B]"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-semibold">
                Index Number
              </label>
              <input
                type="text"
                value={serviceForm.num}
                onChange={(e) => setServiceForm({ ...serviceForm, num: e.target.value })}
                placeholder="01"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] font-mono focus:border-[#F15A3B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-semibold">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={serviceForm.slug}
                onChange={(e) => setServiceForm({ ...serviceForm, slug: e.target.value })}
                placeholder="custom-software-engineering"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] font-mono focus:border-[#F15A3B]"
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-semibold">
                Category
              </label>
              <select
                value={serviceForm.category}
                onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] focus:border-[#F15A3B]"
              >
                <option value="Engineering">Engineering</option>
                <option value="AI & Machine Learning">AI & Machine Learning</option>
                <option value="Cloud & DevOps">Cloud & DevOps</option>
                <option value="Product & UI/UX">Product & UI/UX</option>
                <option value="Strategy & Audit">Strategy & Audit</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-semibold">
              Short Editorial Summary *
            </label>
            <input
              type="text"
              required
              value={serviceForm.summary}
              onChange={(e) => setServiceForm({ ...serviceForm, summary: e.target.value })}
              placeholder="1-2 sentences overview displayed on service cards"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] placeholder:text-[#6B6A65] focus:border-[#F15A3B]"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-semibold">
              Full Detailed Description
            </label>
            <textarea
              rows={3}
              value={serviceForm.description}
              onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
              placeholder="In-depth explanation of deliverables, technical approach, and architectural guarantees"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] placeholder:text-[#6B6A65] focus:border-[#F15A3B] leading-relaxed"
            />
          </div>

          {/* Dynamic Capabilities TagInput */}
          <TagInput
            label="Capabilities & Focus Tags"
            tags={serviceForm.capabilities}
            onChange={(tags) => setServiceForm({ ...serviceForm, capabilities: tags })}
            placeholder="Add capability and press enter..."
            helperText="e.g. Next.js 15, Distributed Systems, Go Microservices, Low-latency Caching"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13]">
            <Switch
              label="Live / Active"
              checked={serviceForm.isActive}
              onChange={(checked) => setServiceForm({ ...serviceForm, isActive: checked })}
            />
            <Switch
              label="Featured"
              checked={serviceForm.featured}
              onChange={(checked) => setServiceForm({ ...serviceForm, featured: checked })}
            />
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-semibold">
                Display Order
              </label>
              <input
                type="number"
                value={serviceForm.order}
                onChange={(e) =>
                  setServiceForm({ ...serviceForm, order: parseInt(e.target.value) || 0 })
                }
                className="w-full px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#171817]/[0.13] text-sm text-[#171817] focus:border-[#F15A3B]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#171817]/[0.13] flex items-center justify-end gap-3 sticky bottom-0 bg-[#FFFFFF] py-2 z-10">
            <button
              type="button"
              onClick={() => setIsServiceModalOpen(false)}
              className="px-5 py-2.5 rounded-xl border border-[#171817]/25 text-xs font-mono uppercase text-[#222322] hover:text-[#171817] hover:bg-[#EAE9E4] font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmittingService}
              className="px-6 py-2.5 rounded-xl bg-[#171817] text-[#F2EFE7] hover:bg-[#F15A3B] text-[#171817] text-xs font-semibold font-mono uppercase tracking-wider flex items-center gap-2 shadow-sm hover:shadow-md disabled:opacity-50"
            >
              {isSubmittingService ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{editingService ? "Update Service" : "Publish Service"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* TECH STACK MODAL */}
      <Modal
        isOpen={isTechModalOpen}
        onClose={() => setIsTechModalOpen(false)}
        title={editingTech ? `Edit: ${editingTech.name}` : "Add Tech Stack Item"}
        subtitle="Manage technology stack badges and tools"
        maxWidth="md"
      >
        <form onSubmit={handleSaveTech} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-semibold">
              Tech / Tool Name *
            </label>
            <input
              type="text"
              required
              value={techForm.name}
              onChange={(e) => setTechForm({ ...techForm, name: e.target.value })}
              placeholder="e.g. Next.js 15, PyTorch, Kubernetes"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] focus:border-[#F15A3B]"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-semibold">
              Category
            </label>
            <select
              value={techForm.category}
              onChange={(e) => setTechForm({ ...techForm, category: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] focus:border-[#F15A3B]"
            >
              <option value="frontend">Frontend</option>
              <option value="backend">Backend</option>
              <option value="cloud">Cloud & Infrastructure</option>
              <option value="ai">AI & Machine Learning</option>
              <option value="design">Design & UI</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-[#D13F20] mb-1 font-semibold">
              Short Description / Version Note
            </label>
            <input
              type="text"
              value={techForm.description}
              onChange={(e) => setTechForm({ ...techForm, description: e.target.value })}
              placeholder="e.g. React 19 App Router & Server Components"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13] text-sm text-[#171817] focus:border-[#F15A3B]"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[#F7F5F0] border border-[#171817]/[0.13]">
            <Switch
              label="Active"
              checked={techForm.isActive}
              onChange={(checked) => setTechForm({ ...techForm, isActive: checked })}
            />
            <div className="w-24">
              <label className="block text-[11px] font-mono uppercase text-[#D13F20] mb-1">
                Order
              </label>
              <input
                type="number"
                value={techForm.order}
                onChange={(e) =>
                  setTechForm({ ...techForm, order: parseInt(e.target.value) || 0 })
                }
                className="w-full px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#171817]/[0.13] text-xs text-[#171817] focus:border-[#F15A3B]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#171817]/[0.13] flex items-center justify-end gap-3 sticky bottom-0 bg-[#FFFFFF] py-2">
            <button
              type="button"
              onClick={() => setIsTechModalOpen(false)}
              className="px-5 py-2.5 rounded-xl border border-[#171817]/25 text-xs font-mono uppercase text-[#222322] hover:text-[#171817] hover:bg-[#EAE9E4] font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmittingTech}
              className="px-6 py-2.5 rounded-xl bg-[#171817] text-[#F2EFE7] hover:bg-[#F15A3B] text-[#171817] text-xs font-semibold font-mono uppercase tracking-wider flex items-center gap-2"
            >
              {isSubmittingTech ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save Tech Item</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
