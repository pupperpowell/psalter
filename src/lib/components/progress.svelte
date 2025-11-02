<script lang="ts">
  let { startDate, endDate }: { startDate: string; endDate: string } = $props();

  // Calculate sunset time (approximately 6:00 PM local time)
  function getSunsetTime(date: Date): Date {
    const sunset = new Date(date);
    sunset.setHours(18, 0, 0, 0); // 6:00 PM
    return sunset;
  }

  // Get the day before the start date at sunset
  function getActualStartDate(): Date {
    const start = new Date(startDate);
    const dayBefore = new Date(start);
    dayBefore.setDate(dayBefore.getDate() - 1);
    return getSunsetTime(dayBefore);
  }

  // Get the end date at sunset
  function getActualEndDate(): Date {
    const end = new Date(endDate);
    return getSunsetTime(end);
  }

  // Calculate current progress
  const progressInfo = $derived(() => {
    const now = new Date();
    const actualStart = getActualStartDate();
    const actualEnd = getActualEndDate();

    // If group hasn't started yet
    if (now < actualStart) {
      const daysUntil = Math.ceil(
        (actualStart.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );
      return {
        status: "upcoming",
        message: `${daysUntil} ${daysUntil === 1 ? "day" : "days"} until group starts`,
        daysUntil,
      };
    }

    // If group has ended
    if (now > actualEnd) {
      return {
        status: "completed",
        message: "Group completed",
        currentDay: 0,
        totalDays: 0,
      };
    }

    // Group is in progress
    const totalDays = Math.ceil(
      (actualEnd.getTime() - actualStart.getTime()) / (1000 * 60 * 60 * 24)
    );
    const daysElapsed = Math.floor(
      (now.getTime() - actualStart.getTime()) / (1000 * 60 * 60 * 24)
    );
    const currentDay = Math.min(daysElapsed, totalDays);

    return {
      status: "in-progress",
      message: `Day ${currentDay} of ${totalDays}`,
      currentDay,
      totalDays,
    };
  });

  // Calculate progress percentage for visual indicator
  const progressPercentage = $derived(() => {
    const info = progressInfo();
    if (info.status === "upcoming" || info.status === "completed") {
      return 0;
    }
    return (info.currentDay! / info.totalDays!) * 100;
  });
</script>

<div class="bg-blue-50 rounded-lg p-6">
  <div class="flex items-center justify-between">
    <h3 class="text-lg mb-2 font-semibold text-gray-800">
      {progressInfo().message}
    </h3>
  </div>

  <div class="space-y-3">
    <!-- Progress bar for in-progress groups -->
    {#if progressInfo().status === "in-progress"}
      <div class="w-full bg-gray-200 rounded-full h-2.5">
        <div
          class="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-out"
          style="width: {progressPercentage()}%"
        ></div>
      </div>
    {/if}

    <!-- Additional context based on status -->
    {#if progressInfo().status === "upcoming"}
      <p class="text-sm text-gray-600">
        (In the liturgical calendar, days begin at sundown)
      </p>
    {:else if progressInfo().status === "in-progress"}
      <p class="text-sm text-gray-600">
        {progressInfo().totalDays! - progressInfo().currentDay!}
        {progressInfo().totalDays! - progressInfo().currentDay! === 1
          ? "day"
          : "days"} remaining
      </p>
    {:else if progressInfo().status === "completed"}
      <p class="text-sm text-gray-600">This group has finished</p>
    {/if}
  </div>
</div>
