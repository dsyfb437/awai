<script lang="ts">
  import { ui } from '~/utils/ui';
import Pagination from "~/components/common/Pagination.svelte";
import FilterControls from "~/features/components/common/FilterControls.svelte";
import { labels } from "~/features/labels";
import type { UserSubjectCollection } from "~/features/types/bangumi";
import type { NsfwMode } from "~/features/types/nsfw";
import { filterNsfw, isBangumiNsfw } from "~/features/utils/nsfw-utils";
import Card from "./Card.svelte";

interface Props {
	sectionId: string;
	items: UserSubjectCollection[];
	isActive: boolean;
	itemsPerPage?: number;
	subjectBaseUrl?: string;
	nsfw?: NsfwMode; // NSFW 处理："off" | "blur" | "hide"
}

const {
	sectionId,
	items,
	isActive,
	itemsPerPage = 24,
	subjectBaseUrl,
	nsfw = "off",
}: Props = $props();

const STATUS_MAP: Record<number, string> = {
	1: "wish",
	2: "collect",
	3: "doing",
	4: "on_hold",
	5: "dropped",
};

const isGame = $derived(sectionId === "game");
const isBook = $derived(sectionId === "book");
const isMusic = $derived(sectionId === "music");

function getFilterLabel(type: "collect" | "doing" | "wish"): string {
	if (isGame) {
		switch (type) {
			case "collect":
				return labels.bangumiFilterGamePlayed;
			case "doing":
				return labels.bangumiFilterGamePlaying;
			case "wish":
				return labels.bangumiFilterGameWish;
		}
	}
	if (isBook) {
		switch (type) {
			case "collect":
				return labels.bangumiFilterBookRead;
			case "doing":
				return labels.bangumiFilterBookReading;
			case "wish":
				return labels.bangumiFilterBookWish;
		}
	}
	if (isMusic) {
		switch (type) {
			case "collect":
				return labels.bangumiFilterMusicListened;
			case "doing":
				return labels.bangumiFilterMusicListening;
			case "wish":
				return labels.bangumiFilterMusicWish;
		}
	}
	switch (type) {
		case "collect":
			return labels.bangumiFilterWatched;
		case "doing":
			return labels.bangumiFilterWatching;
		case "wish":
			return labels.bangumiFilterWish;
	}
}

// NSFW 拦截：mode === "hide" 时过滤掉命中条目
const safeItems = $derived(filterNsfw(items, nsfw, isBangumiNsfw));

const statusCounts = $derived(() => {
	const counts: Record<string, number> = {};
	for (const item of safeItems) {
		const status =
			STATUS_MAP[item.type as keyof typeof STATUS_MAP] || "unknown";
		counts[status] = (counts[status] || 0) + 1;
	}
	return counts;
});

const filters = $derived(() => {
	const counts = statusCounts();
	return [
		{
			value: "all",
			label: labels.bangumiFilterAll,
			count: safeItems.length,
		},
		{
			value: "collect",
			label: getFilterLabel("collect"),
			count: counts.collect || 0,
		},
		{
			value: "doing",
			label: getFilterLabel("doing"),
			count: counts.doing || 0,
		},
		{ value: "wish", label: getFilterLabel("wish"), count: counts.wish || 0 },
		{
			value: "on_hold",
			label: labels.bangumiFilterOnHold,
			count: counts.on_hold || 0,
		},
		{
			value: "dropped",
			label: labels.bangumiFilterDropped,
			count: counts.dropped || 0,
		},
	].filter((f) => f.value === "all" || f.count > 0);
});

let activeFilter = $state("all");
let currentPage = $state(1);

const filteredItems = $derived(
	activeFilter === "all"
		? safeItems
		: safeItems.filter(
				(item) =>
					(STATUS_MAP[item.type as keyof typeof STATUS_MAP] || "unknown") ===
					activeFilter,
			),
);

const totalPages = $derived(
	Math.max(1, Math.ceil(filteredItems.length / itemsPerPage)),
);

const pagedItems = $derived(
	filteredItems.slice(
		(currentPage - 1) * itemsPerPage,
		currentPage * itemsPerPage,
	),
);

function handleFilterChange(filter: string) {
	activeFilter = filter;
	currentPage = 1;
}

function goToPage(page: number) {
	if (page >= 1 && page <= totalPages) {
		currentPage = page;
	}
}
</script>

<div class="media-section" class:hidden={!isActive} data-section={sectionId}>
  {#if safeItems.length > 0}
    <FilterControls
      filters={filters()}
      activeFilter={activeFilter}
      onFilterChange={handleFilterChange}
    />

    <div class="media-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
      {#each pagedItems as item (item.subject_id)}
        <div
          class="media-item"
          data-item-section={sectionId}
          data-item-status={STATUS_MAP[item.type as keyof typeof STATUS_MAP] || "unknown"}
        >
          <Card item={item} loadImage={isActive} {subjectBaseUrl} {nsfw} />
        </div>
      {/each}
    </div>

    <Pagination
      label={ui('番组分页','Collection pages')}
      totalItems={filteredItems.length}
      itemsPerPage={itemsPerPage}
      currentPage={currentPage}
      onPageChange={goToPage}
    />
  {:else}
    <div class="text-center py-12">
      <h3 class="text-xl font-medium text-gray-600 dark:text-gray-400 mb-2">{labels.bangumiNoData}</h3>
      <p class="text-gray-500 dark:text-gray-500">{labels.bangumiNoDataDescription}</p>
    </div>
  {/if}
</div>
