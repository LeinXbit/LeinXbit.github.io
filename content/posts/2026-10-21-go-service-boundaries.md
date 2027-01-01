---
title: 写完第一个 Go 服务之后，我开始在意“边界”
slug: go-service-boundaries
date: 2026-10-21
category: 技术手记
tags: [Go, 后端, 工程思维]
excerpt: 代码能跑起来只是开始。真正让我觉得“开始入门”的，是第一次认真考虑错误应该在哪里停下、context 应该传到哪一层、接口应该由谁来定义。
cover: bridge
featured: false
---

刚开始写 Go 服务时，我最关心的是“能不能跑起来”。路由注册上，数据库连上，接口返回 200，日志里有输出，心里就踏实了。

后来回头看自己写的代码，才发现真正混乱的地方不在语法，而在边界。

## 错误应该在哪里停下

最开始我喜欢这样写：

```go
u, err := repo.FindByID(ctx, id)
if err != nil {
    return nil, err
}
```

看起来没什么问题，但调用方拿到错误时，只知道“出错了”，不知道是参数有问题、数据库没查到，还是连接断了。于是每一层都在猜，最后只能在外层打印一句模糊的“internal error”。

后来我开始给错误加上下文，同时保留原始错误：

```go
func (s *Service) GetUser(ctx context.Context, id string) (*User, error) {
    if id == "" {
        return nil, fmt.Errorf("get user: empty id")
    }

    u, err := s.repo.FindByID(ctx, id)
    if err != nil {
        return nil, fmt.Errorf("get user %s: %w", id, err)
    }
    return u, nil
}
```

`%w` 让我既能在当前层补充“我在做什么”，又不丢掉底层错误本身。上层可以用 `errors.Is` 判断类别，用日志记录完整调用链。

错误不是越早吞掉越安全。该停的地方停，该往上传的地方往上传。

## context 应该穿过，而不是住在结构体里

另一个我踩过的坑，是把 `context.Context` 存进结构体字段里。当时觉得这样每个方法都能随手拿到，很方便。后来才明白，这会毁掉 context 的生命周期语义。

context 描述的是一次请求的边界：截止时间、取消信号、请求内的少量值。它应该沿着调用链往下传，而不是被某个长生命周期的对象长期持有。

```go
func (h *Handler) CreateOrder(w http.ResponseWriter, r *http.Request) {
    ctx, cancel := context.WithTimeout(r.Context(), 3*time.Second)
    defer cancel()

    if err := h.svc.CreateOrder(ctx, /* ... */); err != nil {
        // ...
    }
}
```

谁创建了超时，谁负责 `cancel`。下游只消费这个边界，不擅自把它延长，也不把它藏起来。

## 接口由使用方定义

“接口应该放在哪儿”这个问题，我一开始的做法是：哪个包有实现，就把接口放哪个包里，最好再顺手定义一个“大而全”的接口。

后来发现，调用方往往只需要其中一两个方法。定义一个大接口，只会让 mock 变重、依赖变宽，也让实现方被迫承担不属于自己的契约。

现在更倾向于：**接口靠近使用方，保持小，按需要组合。**

```go
type UserFinder interface {
    FindByID(ctx context.Context, id string) (*User, error)
}
```

需要查用户的服务定义 `UserFinder`，需要写用户的服务定义另一个接口。实现方不需要知道别人怎么抽象它，只需要提供方法。接口变小之后，包与包之间的依赖也清爽了很多。

## 并发也有边界

Go 的 `go` 关键字太顺手了，顺手到很容易忘记：启动一个 goroutine 的人，应该对它什么时候结束负责。

不要在请求处理函数里随手起一个永远不退出的后台任务，也不要把共享状态交给“应该不会同时写”的侥幸。需要并发时，先想清楚三件事：谁取消、错误怎么收集、有没有上限。

## 从“能跑”到“能改”

写完第一个 Go 服务之后，我慢慢发现，工程能力和“会多少语法”关系不大。更多时候，它体现在一些很克制的选择上：

- 错误在哪里补充信息，在哪里向上传递；
- context 在哪里创建，在哪里结束；
- 接口由谁定义，暴露多大的面；
- goroutine 由谁启动，又由谁负责收尾。

这些边界画清楚了，代码才不只是今天能跑，而是下个月还敢改。
