(() => {
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#primary-nav");

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      navigation.classList.toggle("is-open", !isOpen);
    });

    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation");
        navigation.classList.remove("is-open");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation");
        navigation.classList.remove("is-open");
      }
    });
  }

  const filterButtons = document.querySelectorAll("[data-filter]");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(" ");
        card.hidden = filter !== "all" && !categories.includes(filter);
      });
    });
  });

  const year = document.querySelector("#current-year");
  if (year) year.textContent = String(new Date().getFullYear());

  const revealTargets = document.querySelectorAll(
    ".value-item, .project-card, .timeline-item, .activity-list article, .skill-group, .about-copy"
  );

  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealTargets.forEach((target) => {
      target.classList.add("reveal");
      observer.observe(target);
    });
  }

  const githubRepositories = document.querySelector("[data-github-repositories]");
  const githubEvents = document.querySelector("[data-github-events]");
  const githubStats = {
    repositories: document.querySelector('[data-github-stat="repositories"]'),
    stars: document.querySelector('[data-github-stat="stars"]'),
    events: document.querySelector('[data-github-stat="events"]')
  };
  const githubUpdated = document.querySelector("[data-github-updated]");
  const githubUsername = "Farhannovaal";
  const githubApi = "https://api.github.com";

  const formatDate = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Date unavailable";
    return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(date);
  };

  const createElement = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };

  const fetchGitHubJson = async (path) => {
    const response = await fetch(`${githubApi}${path}`, {
      headers: { Accept: "application/vnd.github+json" }
    });
    if (!response.ok) throw new Error(`GitHub API responded with ${response.status}`);
    return response.json();
  };

  const renderRepositories = (repositories) => {
    if (!githubRepositories) return;
    githubRepositories.replaceChildren();
    const visibleRepositories = repositories
      .filter((repo) => !repo.fork && repo.name !== githubUsername.toLowerCase())
      .slice(0, 5);

    if (!visibleRepositories.length) {
      githubRepositories.append(createElement("p", "github-empty", "No public repositories are available right now."));
      return;
    }

    visibleRepositories.forEach((repo) => {
      const link = createElement("a", "github-repo");
      link.href = repo.html_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      const top = createElement("div", "github-repo-top");
      top.append(createElement("span", "github-repo-name", repo.name));
      top.append(createElement("span", "github-repo-arrow", "↗"));
      const description = createElement("p", "github-repo-description", repo.description || "Public repository — no description provided.");
      const meta = createElement("div", "github-repo-meta");
      if (repo.language) {
        const language = createElement("span");
        language.append(createElement("i", "github-language-dot"));
        language.append(document.createTextNode(repo.language));
        meta.append(language);
      }
      meta.append(createElement("span", "", `★ ${repo.stargazers_count || 0} stars`));
      meta.append(createElement("span", "", `Updated ${formatDate(repo.updated_at)}`));
      link.append(top, description, meta);
      githubRepositories.append(link);
    });
  };

  const describeEvent = (event) => {
    const repoName = event.repo?.name || "a repository";
    const payload = event.payload || {};
    switch (event.type) {
      case "PushEvent": {
        const count = payload.commits?.length || 0;
        return { icon: "↥", text: `Pushed ${count || "new"} commit${count === 1 ? "" : "s"} to`, repo: repoName };
      }
      case "PullRequestEvent":
        return { icon: "⇄", text: `${payload.action || "Updated"} a pull request in`, repo: repoName };
      case "IssuesEvent":
        return { icon: "#", text: `${payload.action || "Updated"} an issue in`, repo: repoName };
      case "CreateEvent":
        return { icon: "+", text: `Created ${payload.ref_type || "a resource"} in`, repo: repoName };
      case "ReleaseEvent":
        return { icon: "◆", text: `Published a release in`, repo: repoName };
      case "ForkEvent":
        return { icon: "⑂", text: `Forked`, repo: repoName };
      case "WatchEvent":
        return { icon: "☆", text: `Starred`, repo: repoName };
      case "PublicEvent":
        return { icon: "◉", text: `Made public`, repo: repoName };
      default:
        return null;
    }
  };

  const renderEvents = (events) => {
    if (!githubEvents) return;
    githubEvents.replaceChildren();
    const visibleEvents = events
      .filter((event) => ["PushEvent", "PullRequestEvent", "IssuesEvent", "CreateEvent", "ReleaseEvent", "ForkEvent", "PublicEvent"].includes(event.type))
      .slice(0, 6);

    if (githubStats.events) githubStats.events.textContent = String(visibleEvents.length);
    if (!visibleEvents.length) {
      githubEvents.append(createElement("p", "github-empty", "No recent public development events were returned by GitHub."));
      return;
    }

    visibleEvents.forEach((event) => {
      const details = describeEvent(event);
      if (!details) return;
      const item = createElement("article", "github-event");
      item.append(createElement("span", "github-event-icon", details.icon));
      const copy = createElement("div", "github-event-copy");
      const title = createElement("p", "github-event-title");
      title.append(document.createTextNode(`${details.text} `));
      const repoLink = createElement("a");
      repoLink.href = `https://github.com/${details.repo}`;
      repoLink.target = "_blank";
      repoLink.rel = "noopener noreferrer";
      repoLink.textContent = details.repo;
      repoLink.style.color = "var(--accent)";
      title.append(repoLink);
      copy.append(title, createElement("p", "github-event-meta", formatDate(event.created_at)));
      item.append(copy);
      githubEvents.append(item);
    });
  };

  const loadGitHubActivity = async () => {
    if (!githubRepositories && !githubEvents) return;
    try {
      const [profileResult, repositoriesResult, eventsResult] = await Promise.allSettled([
        fetchGitHubJson(`/users/${githubUsername}`),
        fetchGitHubJson(`/users/${githubUsername}/repos?sort=updated&per_page=100&type=owner`),
        fetchGitHubJson(`/users/${githubUsername}/events/public?per_page=30`)
      ]);

      const publicRepositories = repositoriesResult.status === "fulfilled"
        ? repositoriesResult.value.filter((repo) => !repo.private)
        : [];

      if (githubStats.repositories) {
        const count = profileResult.status === "fulfilled"
          ? profileResult.value.public_repos
          : publicRepositories.length;
        githubStats.repositories.textContent = String(count ?? publicRepositories.length);
      }

      if (githubStats.stars) {
        const stars = publicRepositories.reduce((total, repo) => total + (repo.stargazers_count || 0), 0);
        githubStats.stars.textContent = String(stars);
      }

      if (repositoriesResult.status === "fulfilled") {
        renderRepositories(publicRepositories);
      } else if (githubRepositories) {
        githubRepositories.replaceChildren(createElement("p", "github-error", "Public repositories could not be loaded. Open the GitHub profile to browse them."));
      }

      if (eventsResult.status === "fulfilled") {
        renderEvents(eventsResult.value);
      } else if (githubEvents) {
        githubEvents.replaceChildren(createElement("p", "github-error", "Recent public activity could not be loaded."));
      }

      const hasData = profileResult.status === "fulfilled" || repositoriesResult.status === "fulfilled" || eventsResult.status === "fulfilled";
      if (githubUpdated) {
        githubUpdated.textContent = hasData
          ? `Last fetched ${new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" }).format(new Date())}`
          : "Live data unavailable";
      }
    } catch (error) {
      if (githubRepositories) githubRepositories.replaceChildren(createElement("p", "github-error", "GitHub data is temporarily unavailable. Open the profile to view repositories."));
      if (githubEvents) githubEvents.replaceChildren(createElement("p", "github-error", "Recent activity could not be loaded. The public profile remains available."));
      if (githubUpdated) githubUpdated.textContent = "Live data unavailable";
      console.warn("Unable to load GitHub activity:", error);
    }
  };

  loadGitHubActivity();

})();
