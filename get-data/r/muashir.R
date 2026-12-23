# Mu'ashir health indicators in R: Saudi Arabia alone, or against the GCC or the G20.
#
#   muashir_indicators()                       # what is available
#   muashir_table("life_expectancy", "gcc")    # data table
#   muashir_bar("life_expectancy", "g20")      # bar chart
#
# Base R only, no packages needed. Data: https://muashir.org

.muashir <- new.env()
.muashir$groups <- c(saudi = "Saudi Arabia", gcc = "GCC countries", g20 = "G20 countries")

.muashir_load <- function(group) {
  group <- tolower(group)
  if (!group %in% names(.muashir$groups)) stop("group must be one of: saudi, gcc, g20", call. = FALSE)
  base <- getOption("muashir.base",
    "https://raw.githubusercontent.com/Qhtani1996/muashir-health-indicators/main/data/compare")
  url <- paste0(base, "/", group, ".csv")
  if (is.null(.muashir[[url]])) {
    .muashir[[url]] <- utils::read.csv(url, encoding = "UTF-8", stringsAsFactors = FALSE)
  }
  .muashir[[url]]
}

# Every indicator: the id to use below, its name and unit
muashir_indicators <- function() {
  d <- unique(.muashir_load("saudi")[c("indicator", "name", "unit")])
  rownames(d) <- NULL
  d
}

.muashir_select <- function(indicator, group, year, sex) {
  d <- .muashir_load(group)
  if (!indicator %in% d$indicator) {
    stop("unknown indicator '", indicator, "'. Run muashir_indicators() for the list", call. = FALSE)
  }
  d <- d[d$indicator == indicator & d$sex == sex, ]
  if (is.null(year)) year <- if (tolower(group) == "saudi") "all" else "latest"
  if (year == "latest") d <- d[d$latest == 1, ]
  else if (year != "all") d <- d[d$year == as.integer(year), ]
  if (nrow(d) == 0) {
    stop("no ", indicator, " data for group '", group, "', year ", year, ", sex '", sex, "'", call. = FALSE)
  }
  if (length(unique(d$year)) > 1) return(d[order(d$country, d$year), ])
  d[order(if (d$better[1] == "lower") d$value else -d$value), ]
}

# Members of the group with no figure in the year shown, as a sentence ("" if none)
.muashir_missing <- function(d, group) {
  if (length(unique(d$year)) > 1) return("")
  gone <- sort(setdiff(.muashir_load(group)$country, d$country))
  if (length(gone) == 0) "" else paste0("No ", d$year[1], " figure for: ", paste(gone, collapse = ", "))
}

# year: NULL (Saudi alone: every year; groups: the latest comparable year), "latest", "all", or e.g. 2015
# sex:  "both", "female" or "male"
muashir_table <- function(indicator, group = "gcc", year = NULL, sex = "both") {
  d <- .muashir_select(indicator, group, year, sex)
  gone <- .muashir_missing(d, group)
  if (nzchar(gone)) message(gone)
  d <- d[c("country", "iso3", "year", "sex", "value", "lower", "upper", "unit", "source")]
  rownames(d) <- NULL
  d
}

# One bar per year for Saudi Arabia alone, one bar per country for a group
muashir_bar <- function(indicator, group = "gcc", year = NULL, sex = "both") {
  d <- .muashir_select(indicator, group, year, sex)
  single <- length(unique(d$iso3)) == 1
  if (!single && length(unique(d$year)) > 1) {
    stop("a bar chart of a group needs one year: use year = \"latest\" or a year such as 2015", call. = FALSE)
  }
  label <- formatC(d$value, format = "f", digits = d$decimals[1])
  people <- if (sex == "both") "" else paste0(", ", sex)
  if (single) {
    old <- par(mar = c(5, 5, 3, 1)); on.exit(par(old))
    at <- barplot(d$value, names.arg = d$year, col = "#0b7a55", border = NA, las = 2,
                  ylim = c(0, max(d$value) * 1.1), ylab = d$unit[1])
    if (nrow(d) <= 12) text(at, d$value, label, pos = 3, cex = 0.8, xpd = NA)
    title(paste0(d$short[1], people, ", ", d$country[1]), adj = 0)
  } else {
    old <- par(mar = c(7, 10, 3, 2)); on.exit(par(old))
    r <- d[rev(seq_len(nrow(d))), ]
    at <- barplot(r$value, names.arg = r$country, horiz = TRUE, las = 1, border = NA, cex.names = 0.85,
                  col = ifelse(r$iso3 == "SAU", "#0b7a55", "#c9c9c9"),
                  xlim = c(0, max(r$value) * 1.12), xlab = d$unit[1])
    text(r$value, at, rev(label), pos = 4, cex = 0.8, xpd = NA)
    title(paste0(d$short[1], people, ", ", .muashir$groups[[tolower(group)]], ", ", d$year[1]), adj = 0)
  }
  mtext(paste0("Source: ", d$source[1], ", via Mu'ashir (muashir.org)"),
        side = 1, line = if (single) 4 else 5.5, adj = 0, cex = 0.7, col = "#555555")
  gone <- .muashir_missing(d, group)
  if (nzchar(gone)) mtext(gone, side = 1, line = 4.5, adj = 0, cex = 0.7, col = "#555555")
  invisible(d)
}
